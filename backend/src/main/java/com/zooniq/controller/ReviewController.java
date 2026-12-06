package com.zooniq.controller;

import com.zooniq.dto.ReviewDtos.*;
import com.zooniq.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping(value = "/api/reviews", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDto submitReview(
            @Valid @RequestPart("review") CreateReviewRequest req,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        return reviewService.submitReview(req, photo);
    }

    @GetMapping("/api/reviews/product/{productId}")
    public ProductReviewsResponse getProductReviews(@PathVariable Long productId) {
        return reviewService.getProductReviews(productId);
    }

    @GetMapping("/api/reviews/featured")
    public List<ReviewDto> getFeaturedTestimonials() {
        return reviewService.getFeaturedTestimonials();
    }

    @GetMapping("/api/admin/reviews")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ReviewDto> getAllAdmin() {
        return reviewService.getAllAdmin();
    }

    @PatchMapping("/api/admin/reviews/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ReviewDto approveReview(@PathVariable Long id, @RequestParam(required = false) Boolean approved) {
        return reviewService.toggleApprove(id, approved);
    }

    @PatchMapping("/api/admin/reviews/{id}/feature")
    @PreAuthorize("hasRole('ADMIN')")
    public ReviewDto featureReview(@PathVariable Long id, @RequestParam(required = false) Boolean featured) {
        return reviewService.toggleFeatured(id, featured);
    }

    @DeleteMapping("/api/admin/reviews/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
    }
}
