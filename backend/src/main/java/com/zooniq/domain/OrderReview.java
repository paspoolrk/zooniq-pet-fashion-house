package com.zooniq.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "order_reviews",
    uniqueConstraints = @UniqueConstraint(name = "uk_order_reviews_order_product", columnNames = {"order_id", "product_id"})
)
public class OrderReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "customer_name", nullable = false, length = 120)
    private String customerName;

    @Column(name = "pet_name", nullable = false, length = 80)
    private String petName;

    @Column(name = "breed_name", nullable = false, length = 120)
    private String breedName;

    @Column(nullable = false)
    private int rating;

    @Column(name = "fit_feedback", nullable = false, length = 24)
    private String fitFeedback; // RUNS_SMALL, TRUE_TO_SIZE, RUNS_LARGE

    @Column(nullable = false, length = 1000)
    private String comment;

    @Column(name = "pet_photo_url", length = 500)
    private String petPhotoUrl;

    @Column(name = "is_verified_purchase", nullable = false)
    private boolean verifiedPurchase = true;

    @Column(name = "is_approved", nullable = false)
    private boolean approved = false;

    @Column(name = "is_featured_testimonial", nullable = false)
    private boolean featuredTestimonial = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getPetName() { return petName; }
    public void setPetName(String petName) { this.petName = petName; }
    public String getBreedName() { return breedName; }
    public void setBreedName(String breedName) { this.breedName = breedName; }
    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
    public String getFitFeedback() { return fitFeedback; }
    public void setFitFeedback(String fitFeedback) { this.fitFeedback = fitFeedback; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public String getPetPhotoUrl() { return petPhotoUrl; }
    public void setPetPhotoUrl(String petPhotoUrl) { this.petPhotoUrl = petPhotoUrl; }
    public boolean isVerifiedPurchase() { return verifiedPurchase; }
    public void setVerifiedPurchase(boolean verifiedPurchase) { this.verifiedPurchase = verifiedPurchase; }
    public boolean isApproved() { return approved; }
    public void setApproved(boolean approved) { this.approved = approved; }
    public boolean isFeaturedTestimonial() { return featuredTestimonial; }
    public void setFeaturedTestimonial(boolean featuredTestimonial) { this.featuredTestimonial = featuredTestimonial; }
    public Instant getCreatedAt() { return createdAt; }
}
