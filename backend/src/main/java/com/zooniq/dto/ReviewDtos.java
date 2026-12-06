package com.zooniq.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.time.Instant;
import java.util.List;

public class ReviewDtos {
    public record CreateReviewRequest(
            @NotBlank String orderNumber,
            @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{8,18}$", message = "Invalid WhatsApp phone") String whatsappPhone,
            @Min(1) Long productId,
            @NotBlank String petName,
            @NotBlank String breedName,
            @Min(1) @Max(5) int rating,
            @NotBlank @Pattern(regexp = "RUNS_SMALL|TRUE_TO_SIZE|RUNS_LARGE") String fitFeedback,
            @NotBlank String comment
    ) {}

    public record ReviewDto(
            Long id,
            Long orderId,
            String orderNumber,
            Long productId,
            String productName,
            String productSlug,
            String customerName,
            String petName,
            String breedName,
            int rating,
            String fitFeedback,
            String comment,
            String petPhotoUrl,
            boolean verifiedPurchase,
            boolean approved,
            boolean featuredTestimonial,
            Instant createdAt
    ) {}

    public record FitBreakdownDto(
            long runsSmall,
            long trueToSize,
            long runsLarge
    ) {}

    public record ProductReviewsResponse(
            double averageRating,
            long totalReviews,
            FitBreakdownDto fitBreakdown,
            List<ReviewDto> reviews
    ) {}
}
