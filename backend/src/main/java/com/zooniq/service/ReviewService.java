package com.zooniq.service;

import com.zooniq.domain.Order;
import com.zooniq.domain.OrderReview;
import com.zooniq.domain.Product;
import com.zooniq.dto.ReviewDtos.*;
import com.zooniq.exception.BusinessConflictException;
import com.zooniq.exception.ResourceNotFoundException;
import com.zooniq.repository.OrderRepository;
import com.zooniq.repository.OrderReviewRepository;
import com.zooniq.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class ReviewService {

    private final OrderReviewRepository reviewRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ImageStorageService imageStorageService;

    public ReviewService(
            OrderReviewRepository reviewRepository,
            OrderRepository orderRepository,
            ProductRepository productRepository,
            ImageStorageService imageStorageService) {
        this.reviewRepository = reviewRepository;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.imageStorageService = imageStorageService;
    }

    @Transactional
    public ReviewDto submitReview(CreateReviewRequest req, MultipartFile petPhoto) {
        String normalizedPhone = req.whatsappPhone().replaceAll("[^0-9+]", "");
        Order order = orderRepository
                .findByOrderNumberIgnoreCaseAndCustomerPhone(req.orderNumber().trim(), normalizedPhone)
                .orElseThrow(() -> new ResourceNotFoundException("No order found matching that order number and WhatsApp phone."));

        if (!"DELIVERED".equalsIgnoreCase(order.getOrderStatus())) {
            throw new BusinessConflictException("Reviews can only be submitted after your order is DELIVERED.");
        }

        boolean productInOrder = order.getItems().stream()
                .anyMatch(item -> item.getVariant().getProduct().getId().equals(req.productId()));
        if (!productInOrder) {
            throw new IllegalArgumentException("This product was not part of the specified order.");
        }

        if (reviewRepository.existsByOrderIdAndProductId(order.getId(), req.productId())) {
            throw new BusinessConflictException("You have already reviewed this product for order " + order.getOrderNumber() + ".");
        }

        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        String savedFilename = imageStorageService.storeValidatedImage(petPhoto);

        OrderReview review = new OrderReview();
        review.setOrder(order);
        review.setProduct(product);
        review.setCustomerName(order.getCustomerName());
        review.setPetName(req.petName().trim());
        review.setBreedName(req.breedName().trim());
        review.setRating(req.rating());
        review.setFitFeedback(req.fitFeedback());
        review.setComment(req.comment().trim());
        review.setPetPhotoUrl(savedFilename != null ? "/api/uploads/" + savedFilename : null);
        review.setVerifiedPurchase(true);
        review.setApproved(false);
        review.setFeaturedTestimonial(false);

        return toDto(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public ProductReviewsResponse getProductReviews(Long productId) {
        List<OrderReview> approved = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId);
        double avg = approved.isEmpty()
                ? 0.0
                : Math.round(approved.stream().mapToInt(OrderReview::getRating).average().orElse(0.0) * 10.0) / 10.0;

        long runsSmall = approved.stream().filter(r -> "RUNS_SMALL".equals(r.getFitFeedback())).count();
        long trueToSize = approved.stream().filter(r -> "TRUE_TO_SIZE".equals(r.getFitFeedback())).count();
        long runsLarge = approved.stream().filter(r -> "RUNS_LARGE".equals(r.getFitFeedback())).count();

        return new ProductReviewsResponse(
                avg,
                approved.size(),
                new FitBreakdownDto(runsSmall, trueToSize, runsLarge),
                approved.stream().map(this::toDto).toList()
        );
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getFeaturedTestimonials() {
        return reviewRepository.findByApprovedTrueAndFeaturedTestimonialTrueOrderByCreatedAtDesc()
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getAllAdmin() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional
    public ReviewDto toggleApprove(Long id, Boolean approved) {
        OrderReview r = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        boolean next = approved != null ? approved : !r.isApproved();
        r.setApproved(next);
        if (!next) {
            r.setFeaturedTestimonial(false);
        }
        return toDto(reviewRepository.save(r));
    }

    @Transactional
    public ReviewDto toggleFeatured(Long id, Boolean featured) {
        OrderReview r = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        boolean next = featured != null ? featured : !r.isFeaturedTestimonial();
        if (next && !r.isApproved()) {
            r.setApproved(true);
        }
        r.setFeaturedTestimonial(next);
        return toDto(reviewRepository.save(r));
    }

    @Transactional
    public void deleteReview(Long id) {
        if (!reviewRepository.existsById(id)) {
            throw new ResourceNotFoundException("Review not found");
        }
        reviewRepository.deleteById(id);
    }

    private ReviewDto toDto(OrderReview r) {
        return new ReviewDto(
                r.getId(),
                r.getOrder().getId(),
                r.getOrder().getOrderNumber(),
                r.getProduct().getId(),
                r.getProduct().getName(),
                r.getProduct().getSlug(),
                r.getCustomerName(),
                r.getPetName(),
                r.getBreedName(),
                r.getRating(),
                r.getFitFeedback(),
                r.getComment(),
                r.getPetPhotoUrl(),
                r.isVerifiedPurchase(),
                r.isApproved(),
                r.isFeaturedTestimonial(),
                r.getCreatedAt()
        );
    }
}
