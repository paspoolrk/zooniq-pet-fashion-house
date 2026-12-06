package com.zooniq.repository;

import com.zooniq.domain.OrderReview;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderReviewRepository extends JpaRepository<OrderReview, Long> {
    @EntityGraph(attributePaths = {"product", "order"})
    List<OrderReview> findByProductIdAndApprovedTrueOrderByCreatedAtDesc(Long productId);

    @EntityGraph(attributePaths = {"product", "order"})
    List<OrderReview> findByApprovedTrueAndFeaturedTestimonialTrueOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"product", "order"})
    List<OrderReview> findAllByOrderByCreatedAtDesc();

    boolean existsByOrderIdAndProductId(Long orderId, Long productId);
}
