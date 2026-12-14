package com.zooniq.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.time.Instant;
import java.util.List;

public class CustomOrderDtos {
    public record CreateCustomOrderRequest(
            @NotBlank String customerName,
            @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,18}$", message = "Invalid phone number") String customerPhone,
            @NotBlank @Email String customerEmail,
            @NotBlank String petName,
            @NotBlank @Pattern(regexp = "DOG|CAT") String species,
            @NotBlank String breed,
            @NotBlank String morphologyCut,
            @Min(1) Long clothStyleId,
            @Min(10) int neckCm,
            @Min(15) int chestCm,
            @Min(15) int backLengthCm,
            @NotBlank String preferredSize,
            String embroideryText,
            @NotBlank String fabricColorPreference,
            @NotBlank String occasion,
            @AssertTrue(message = "You must agree to ZOONIQ's No-Return & Hygiene Policy.") boolean policyAccepted
    ) {}

    public record CustomOrderDto(
            Long id,
            String ticketNumber,
            String customerName,
            String customerPhone,
            String customerEmail,
            String petName,
            String species,
            String breed,
            String morphologyCut,
            Long clothStyleId,
            String clothStyleName,
            int neckCm,
            int chestCm,
            int backLengthCm,
            String preferredSize,
            String embroideryText,
            String fabricColorPreference,
            String occasion,
            String referencePhotoUrl,
            String stitchingStatus,
            String tailorNotes,
            int estimatedPriceInr,
            String whatsappCustomerUrl,
            boolean cancellable,
            Instant cancelledAt,
            String cancellationReason,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record CancelCustomOrderRequest(
            @NotBlank String ticketNumber,
            @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,18}$", message = "Invalid phone number") String phone,
            String reason
    ) {}

    public record UpdateCustomOrderRequest(
            @NotBlank @Pattern(regexp = "PENDING_REVIEW|FABRIC_CUTTING|EMBROIDERY|STITCHING|READY_TO_SHIP|CANCELLED") String stitchingStatus,
            String tailorNotes
    ) {}

    public record LowStockAlertDto(
            Long variantId,
            Long productId,
            String productName,
            String size,
            String color,
            String sku,
            int stockQty,
            int lowStockThreshold
    ) {}

    public record AdminKpiDto(
            long totalProducts,
            long totalOrders,
            long pendingBespokeOrders,
            long lowStockCount,
            long totalRevenueInr,
            List<LowStockAlertDto> lowStockAlerts
    ) {}
}
