package com.zooniq.service;

import com.zooniq.domain.ClothStyle;
import com.zooniq.domain.CustomStitchingOrder;
import com.zooniq.dto.CustomOrderDtos.*;
import com.zooniq.event.CustomOrderPlacedEvent;
import com.zooniq.event.OrderCancelledEvent;
import com.zooniq.exception.BusinessConflictException;
import com.zooniq.exception.ResourceNotFoundException;
import com.zooniq.repository.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
import java.time.Year;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class CustomOrderService {

    private final CustomStitchingOrderRepository customOrderRepository;
    private final ClothStyleRepository clothStyleRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProductVariantRepository variantRepository;
    private final ImageStorageService imageStorageService;
    private final ApplicationEventPublisher eventPublisher;

    public CustomOrderService(
            CustomStitchingOrderRepository customOrderRepository,
            ClothStyleRepository clothStyleRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            ProductVariantRepository variantRepository,
            ImageStorageService imageStorageService,
            ApplicationEventPublisher eventPublisher) {
        this.customOrderRepository = customOrderRepository;
        this.clothStyleRepository = clothStyleRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.variantRepository = variantRepository;
        this.imageStorageService = imageStorageService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public CustomOrderDto createCustomOrder(CreateCustomOrderRequest req, MultipartFile referencePhoto) {
        if (!req.policyAccepted()) {
            throw new IllegalArgumentException("You must agree to ZOONIQ's No-Return & Hygiene Policy.");
        }
        ClothStyle style = clothStyleRepository.findById(req.clothStyleId())
                .orElseThrow(() -> new ResourceNotFoundException("Cloth style not found"));

        String savedFilename = imageStorageService.storeValidatedImage(referencePhoto);

        CustomStitchingOrder order = new CustomStitchingOrder();
        order.setTicketNumber(generateTicketNumber());
        order.setCustomerName(req.customerName().trim());
        order.setCustomerPhone(req.customerPhone().replaceAll("[^0-9+]", ""));
        order.setCustomerEmail(req.customerEmail().trim());
        order.setPetName(req.petName().trim());
        order.setSpecies(req.species().toUpperCase());
        order.setBreed(req.breed().trim());
        order.setMorphologyCut(req.morphologyCut().trim().toUpperCase());
        order.setClothStyle(style);
        order.setNeckCm(req.neckCm());
        order.setChestCm(req.chestCm());
        order.setBackLengthCm(req.backLengthCm());
        order.setPreferredSize(req.preferredSize().trim().toUpperCase());
        order.setEmbroideryText(req.embroideryText() == null ? null : req.embroideryText().trim());
        order.setFabricColorPreference(req.fabricColorPreference().trim());
        order.setOccasion(req.occasion().trim());
        order.setReferencePhotoPath(savedFilename);
        order.setStitchingStatus("PENDING_REVIEW");
        order.setEstimatedPriceInr(estimatePrice(style.isEthnic(), req.embroideryText(), req.chestCm()));
        order.setPolicyAcceptedAt(Instant.now());

        CustomStitchingOrder saved = customOrderRepository.save(order);
        eventPublisher.publishEvent(new CustomOrderPlacedEvent(
                saved.getTicketNumber(),
                saved.getCustomerName(),
                saved.getCustomerPhone(),
                saved.getPetName(),
                saved.getSpecies(),
                saved.getBreed(),
                style.getName(),
                saved.getEstimatedPriceInr()
        ));
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public CustomOrderDto trackCustomOrder(String ticketNumber, String phone) {
        String normalizedPhone = phone.replaceAll("[^0-9+]", "");
        CustomStitchingOrder order = customOrderRepository
                .findByTicketNumberIgnoreCaseAndCustomerPhone(ticketNumber.trim(), normalizedPhone)
                .orElseThrow(() -> new ResourceNotFoundException("No bespoke ticket found matching that ticket number and phone."));
        return toDto(order);
    }

    @Transactional(readOnly = true)
    public List<CustomOrderDto> getAllAdmin() {
        return customOrderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional
    public CustomOrderDto updateCustomOrder(Long id, UpdateCustomOrderRequest req) {
        CustomStitchingOrder order = customOrderRepository.findWithStyleById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bespoke order not found"));
        if ("CANCELLED".equals(req.stitchingStatus()) && !"CANCELLED".equals(order.getStitchingStatus())) {
            order.setCancelledAt(Instant.now());
            order.setCancelledBy("ADMIN");
        }
        order.setStitchingStatus(req.stitchingStatus());
        order.setTailorNotes(req.tailorNotes());
        return toDto(customOrderRepository.save(order));
    }

    @Transactional
    public CustomOrderDto cancelCustomOrderByCustomer(CancelCustomOrderRequest req) {
        String normalizedPhone = req.phone().replaceAll("[^0-9+]", "");
        CustomStitchingOrder order = customOrderRepository
                .findByTicketNumberIgnoreCaseAndCustomerPhone(req.ticketNumber().trim(), normalizedPhone)
                .orElseThrow(() -> new ResourceNotFoundException("No bespoke ticket found matching that ticket number and phone."));

        if ("CANCELLED".equals(order.getStitchingStatus())) {
            throw new BusinessConflictException("This bespoke ticket is already cancelled.");
        }
        if (!"PENDING_REVIEW".equals(order.getStitchingStatus())) {
            throw new BusinessConflictException(
                    "Your bespoke garment has already entered " + order.getStitchingStatus()
                            + " and can no longer be cancelled.");
        }

        order.setStitchingStatus("CANCELLED");
        order.setCancelledAt(Instant.now());
        order.setCancelledBy("CUSTOMER");
        order.setCancellationReason(
                req.reason() == null || req.reason().isBlank() ? "Cancelled by customer" : req.reason().trim());
        CustomStitchingOrder saved = customOrderRepository.save(order);
        eventPublisher.publishEvent(new OrderCancelledEvent(
                saved.getTicketNumber(),
                "BESPOKE",
                saved.getCustomerName(),
                saved.getCustomerPhone(),
                saved.getCancellationReason()
        ));
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public AdminKpiDto getAdminKpis() {
        var lowStock = variantRepository.findLowStockVariants().stream()
                .map(v -> new LowStockAlertDto(
                        v.getId(),
                        v.getProduct().getId(),
                        v.getProduct().getName(),
                        v.getSize(),
                        v.getColor(),
                        v.getSku(),
                        v.getStockQty(),
                        v.getLowStockThreshold()
                ))
                .toList();

        long pendingBespoke = customOrderRepository.findAll().stream()
                .filter(c -> !"READY_TO_SHIP".equals(c.getStitchingStatus())
                        && !"CANCELLED".equals(c.getStitchingStatus()))
                .count();

        long revenue = orderRepository.findAll().stream()
                .filter(o -> !"CANCELLED".equals(o.getOrderStatus()))
                .mapToLong(o -> o.getTotalInr())
                .sum();

        return new AdminKpiDto(
                productRepository.count(),
                orderRepository.count(),
                pendingBespoke,
                lowStock.size(),
                revenue,
                lowStock
        );
    }

    public Path resolveUploadPath(String filename) {
        return imageStorageService.resolveUploadPath(filename);
    }

    private int estimatePrice(boolean ethnic, String embroideryText, int chestCm) {
        int base = ethnic ? 2799 : 2199;
        int sizeAddon = chestCm > 60 ? 400 : (chestCm > 45 ? 200 : 0);
        int embroideryAddon = (embroideryText != null && !embroideryText.isBlank()) ? 350 : 0;
        return base + sizeAddon + embroideryAddon;
    }

    private String generateTicketNumber() {
        int year = Year.now().getValue();
        int seq = ThreadLocalRandom.current().nextInt(1000, 10000);
        return "ZNQ-BSP-" + year + "-" + seq;
    }

    private CustomOrderDto toDto(CustomStitchingOrder o) {
        String photoUrl = o.getReferencePhotoPath() != null
                ? "/api/uploads/" + o.getReferencePhotoPath()
                : null;
        String digitsPhone = o.getCustomerPhone().replaceAll("[^0-9]", "");
        String msg = "Namaste " + o.getCustomerName() + "! Regarding " + o.getPetName()
                + "'s ZOONIQ Bespoke Ticket *" + o.getTicketNumber() + "* ("
                + o.getClothStyle().getName() + ", status: " + o.getStitchingStatus() + ").";
        String waUrl = "https://wa.me/" + digitsPhone + "?text=" + URLEncoder.encode(msg, StandardCharsets.UTF_8);

        return new CustomOrderDto(
                o.getId(), o.getTicketNumber(), o.getCustomerName(), o.getCustomerPhone(),
                o.getCustomerEmail(), o.getPetName(), o.getSpecies(), o.getBreed(),
                o.getMorphologyCut(), o.getClothStyle().getId(), o.getClothStyle().getName(),
                o.getNeckCm(), o.getChestCm(), o.getBackLengthCm(), o.getPreferredSize(),
                o.getEmbroideryText(), o.getFabricColorPreference(), o.getOccasion(),
                photoUrl, o.getStitchingStatus(), o.getTailorNotes(), o.getEstimatedPriceInr(),
                waUrl, "PENDING_REVIEW".equals(o.getStitchingStatus()),
                o.getCancelledAt(), o.getCancellationReason(), o.getCreatedAt(), o.getUpdatedAt()
        );
    }
}
