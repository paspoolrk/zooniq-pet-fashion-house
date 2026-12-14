package com.zooniq.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import java.time.Instant;
import java.util.List;

public class OrderDtos {
    public record OrderItemRequest(
            @Min(1) Long variantId,
            @Min(1) int quantity
    ) {}

    public record CreateOrderRequest(
            @NotBlank String customerName,
            @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,18}$", message = "Invalid phone number") String customerPhone,
            @NotBlank @Email String customerEmail,
            @NotBlank String shippingAddress,
            @NotBlank String city,
            @NotBlank @Pattern(regexp = "^[0-9]{5,10}$", message = "Invalid pincode") String pincode,
            @AssertTrue(message = "You must agree to ZOONIQ's No-Return & Hygiene Policy.") boolean policyAccepted,
            @NotEmpty @Valid List<OrderItemRequest> items
    ) {}

    public record OrderItemDto(
            Long id,
            Long productId,
            Long variantId,
            String productName,
            String size,
            String color,
            int quantity,
            int unitPriceInr
    ) {}

    public record OrderDto(
            Long id,
            String orderNumber,
            String customerName,
            String customerPhone,
            String customerEmail,
            String shippingAddress,
            String city,
            String pincode,
            String paymentMethod,
            String paymentStatus,
            String orderStatus,
            int totalInr,
            String whatsappUrl,
            String upiId,
            boolean cancellable,
            Instant cancelDeadline,
            Instant cancelledAt,
            String cancellationReason,
            Instant createdAt,
            List<OrderItemDto> items
    ) {}

    public record CancelOrderRequest(
            @NotBlank String orderNumber,
            @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,18}$", message = "Invalid phone number") String phone,
            String reason
    ) {}

    public record UpdateOrderStatusRequest(
            @NotBlank @Pattern(regexp = "PENDING_UPI|PAID|REFUND_PENDING|REFUNDED|CANCELLED") String paymentStatus,
            @NotBlank @Pattern(regexp = "PLACED|CONFIRMED|PACKED|SHIPPED|DELIVERED|CANCELLED") String orderStatus
    ) {}
}
