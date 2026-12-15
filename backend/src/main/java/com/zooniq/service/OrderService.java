package com.zooniq.service;

import com.zooniq.domain.Order;
import com.zooniq.domain.OrderItem;
import com.zooniq.domain.ProductVariant;
import com.zooniq.dto.OrderDtos.*;
import com.zooniq.event.OrderCancelledEvent;
import com.zooniq.event.OrderPlacedEvent;
import com.zooniq.exception.BusinessConflictException;
import com.zooniq.exception.ResourceNotFoundException;
import com.zooniq.repository.OrderRepository;
import com.zooniq.repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final Set<String> CUSTOMER_CANCELLABLE_STATUSES = Set.of("PLACED", "CONFIRMED");

    private final OrderRepository orderRepository;
    private final ProductVariantRepository variantRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final String whatsappBusinessNumber;
    private final String upiId;
    private final long cancelWindowMinutes;

    public OrderService(
            OrderRepository orderRepository,
            ProductVariantRepository variantRepository,
            ApplicationEventPublisher eventPublisher,
            @Value("${app.checkout.whatsapp-number:918217052697}") String whatsappBusinessNumber,
            @Value("${app.checkout.upi-id:zooniq@upi}") String upiId,
            @Value("${app.checkout.cancel-window-minutes:120}") long cancelWindowMinutes) {
        this.orderRepository = orderRepository;
        this.variantRepository = variantRepository;
        this.eventPublisher = eventPublisher;
        this.whatsappBusinessNumber = whatsappBusinessNumber;
        this.upiId = upiId;
        this.cancelWindowMinutes = cancelWindowMinutes;
    }

    @Transactional
    public OrderDto createOrder(CreateOrderRequest req) {
        if (!req.policyAccepted()) {
            throw new IllegalArgumentException("You must agree to ZOONIQ's No-Return & Hygiene Policy.");
        }
        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setCustomerName(req.customerName().trim());
        order.setCustomerPhone(normalizePhone(req.customerPhone()));
        order.setCustomerEmail(req.customerEmail().trim());
        order.setShippingAddress(req.shippingAddress().trim());
        order.setCity(req.city().trim());
        order.setPincode(req.pincode().trim());
        order.setPaymentMethod("WHATSAPP_UPI");
        order.setPaymentStatus("PENDING_UPI");
        order.setOrderStatus("PLACED");
        order.setPolicyAcceptedAt(Instant.now());

        int total = 0;
        StringBuilder itemsSummary = new StringBuilder();
        for (OrderItemRequest itemReq : req.items()) {
            ProductVariant variant = variantRepository.findById(itemReq.variantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product variant not found: " + itemReq.variantId()));
            if (variant.getStockQty() < itemReq.quantity()) {
                throw new BusinessConflictException(
                        "Insufficient stock for " + variant.getProduct().getName()
                                + " (" + variant.getSize() + "). Available: " + variant.getStockQty());
            }
            variant.setStockQty(variant.getStockQty() - itemReq.quantity());
            variantRepository.save(variant);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setVariant(variant);
            oi.setProductName(variant.getProduct().getName());
            oi.setSize(variant.getSize());
            oi.setColor(variant.getColor());
            oi.setQuantity(itemReq.quantity());
            oi.setUnitPriceInr(variant.getPriceInr());
            order.getItems().add(oi);

            total += variant.getPriceInr() * itemReq.quantity();
            itemsSummary.append("- ")
                    .append(variant.getProduct().getName())
                    .append(" (").append(variant.getSize()).append(", ").append(variant.getColor()).append(") x")
                    .append(itemReq.quantity())
                    .append("\n");
        }

        order.setTotalInr(total);
        order.setWhatsappUrl(buildWhatsappUrl(order, itemsSummary.toString()));
        Order saved = orderRepository.save(order);
        eventPublisher.publishEvent(new OrderPlacedEvent(
                saved.getOrderNumber(),
                saved.getCustomerName(),
                saved.getCustomerPhone(),
                saved.getCity(),
                saved.getPincode(),
                saved.getTotalInr(),
                saved.getPaymentStatus(),
                itemsSummary.toString()
        ));
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public OrderDto trackOrder(String orderNumber, String phone) {
        Order order = orderRepository.findByOrderNumberIgnoreCaseAndCustomerPhone(
                        orderNumber.trim(), normalizePhone(phone))
                .orElseThrow(() -> new ResourceNotFoundException("No order found matching that order number and phone."));
        return toDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrdersAdmin() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional
    public OrderDto updateOrderStatus(Long id, UpdateOrderStatusRequest req) {
        Order order = orderRepository.findWithItemsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        String previousStatus = order.getOrderStatus();
        String nextStatus = req.orderStatus();

        // Auto-restock variants if transitioning into CANCELLED
        if (!"CANCELLED".equals(previousStatus) && "CANCELLED".equals(nextStatus)) {
            restockOrderItems(order);
            order.setCancelledAt(Instant.now());
            order.setCancelledBy("ADMIN");
        }

        order.setPaymentStatus(req.paymentStatus());
        order.setOrderStatus(nextStatus);
        return toDto(orderRepository.save(order));
    }

    @Transactional
    public OrderDto cancelOrderByCustomer(CancelOrderRequest req) {
        Order order = orderRepository.findByOrderNumberIgnoreCaseAndCustomerPhone(
                        req.orderNumber().trim(), normalizePhone(req.phone()))
                .orElseThrow(() -> new ResourceNotFoundException("No order found matching that order number and phone."));

        if ("CANCELLED".equals(order.getOrderStatus())) {
            throw new BusinessConflictException("This order is already cancelled.");
        }
        if (!CUSTOMER_CANCELLABLE_STATUSES.contains(order.getOrderStatus())) {
            throw new BusinessConflictException(
                    "Order cannot be cancelled online once it is " + order.getOrderStatus() + ".");
        }
        Instant deadline = order.getCreatedAt().plus(cancelWindowMinutes, ChronoUnit.MINUTES);
        if (Instant.now().isAfter(deadline)) {
            throw new BusinessConflictException(
                    "The " + cancelWindowMinutes + "-minute self-service cancellation window has expired.");
        }

        restockOrderItems(order);
        order.setOrderStatus("CANCELLED");
        order.setPaymentStatus("PAID".equals(order.getPaymentStatus()) ? "REFUND_PENDING" : "CANCELLED");
        order.setCancelledAt(Instant.now());
        order.setCancelledBy("CUSTOMER");
        order.setCancellationReason(
                req.reason() == null || req.reason().isBlank() ? "Cancelled by customer" : req.reason().trim());

        Order saved = orderRepository.save(order);
        eventPublisher.publishEvent(new OrderCancelledEvent(
                saved.getOrderNumber(),
                "STANDARD",
                saved.getCustomerName(),
                saved.getCustomerPhone(),
                saved.getCancellationReason()
        ));
        return toDto(saved);
    }

    private void restockOrderItems(Order order) {
        for (OrderItem item : order.getItems()) {
            ProductVariant variant = item.getVariant();
            variant.setStockQty(variant.getStockQty() + item.getQuantity());
            variantRepository.save(variant);
        }
    }

    private String generateOrderNumber() {
        int year = Year.now().getValue();
        int seq = ThreadLocalRandom.current().nextInt(1000, 10000);
        return "ZNQ-" + year + "-" + seq;
    }

    private String normalizePhone(String phone) {
        return phone.replaceAll("[^0-9+]", "");
    }

    private String buildWhatsappUrl(Order order, String itemsSummary) {
        String message = "Namaste ZOONIQ Atelier! 🐾✨\n"
                + "I just placed Order *" + order.getOrderNumber() + "*\n\n"
                + itemsSummary + "\n"
                + "Total: ₹" + order.getTotalInr() + "\n"
                + "UPI ID: " + upiId + "\n"
                + "Deliver to: " + order.getCustomerName() + ", " + order.getCity() + " - " + order.getPincode() + "\n"
                + "Sharing my UPI payment screenshot shortly!";
        return "https://wa.me/" + whatsappBusinessNumber + "?text=" + URLEncoder.encode(message, StandardCharsets.UTF_8);
    }

    private OrderDto toDto(Order o) {
        Instant deadline = o.getCreatedAt().plus(cancelWindowMinutes, ChronoUnit.MINUTES);
        boolean cancellable = CUSTOMER_CANCELLABLE_STATUSES.contains(o.getOrderStatus())
                && Instant.now().isBefore(deadline);
        return new OrderDto(
                o.getId(), o.getOrderNumber(), o.getCustomerName(), o.getCustomerPhone(),
                o.getCustomerEmail(), o.getShippingAddress(), o.getCity(), o.getPincode(),
                o.getPaymentMethod(), o.getPaymentStatus(), o.getOrderStatus(),
                o.getTotalInr(), o.getWhatsappUrl(), upiId,
                cancellable, deadline, o.getCancelledAt(), o.getCancellationReason(),
                o.getCreatedAt(),
                o.getItems().stream().map(i -> new OrderItemDto(
                        i.getId(), i.getVariant().getProduct().getId(), i.getVariant().getId(), i.getProductName(),
                        i.getSize(), i.getColor(), i.getQuantity(), i.getUnitPriceInr()
                )).toList()
        );
    }
}
