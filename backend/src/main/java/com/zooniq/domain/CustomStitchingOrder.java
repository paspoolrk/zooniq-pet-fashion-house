package com.zooniq.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "custom_stitching_orders")
public class CustomStitchingOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ticket_number", nullable = false, unique = true, length = 40)
    private String ticketNumber;

    @Column(name = "customer_name", nullable = false, length = 120)
    private String customerName;

    @Column(name = "customer_phone", nullable = false, length = 20)
    private String customerPhone;

    @Column(name = "customer_email", nullable = false, length = 180)
    private String customerEmail;

    @Column(name = "pet_name", nullable = false, length = 80)
    private String petName;

    @Column(nullable = false, length = 20)
    private String species;

    @Column(nullable = false, length = 120)
    private String breed;

    @Column(name = "morphology_cut", nullable = false, length = 40)
    private String morphologyCut;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cloth_style_id", nullable = false)
    private ClothStyle clothStyle;

    @Column(name = "neck_cm", nullable = false)
    private int neckCm;

    @Column(name = "chest_cm", nullable = false)
    private int chestCm;

    @Column(name = "back_length_cm", nullable = false)
    private int backLengthCm;

    @Column(name = "preferred_size", nullable = false, length = 16)
    private String preferredSize;

    @Column(name = "embroidery_text", length = 60)
    private String embroideryText;

    @Column(name = "fabric_color_preference", nullable = false, length = 120)
    private String fabricColorPreference;

    @Column(nullable = false, length = 80)
    private String occasion;

    @Column(name = "reference_photo_path", length = 500)
    private String referencePhotoPath;

    @Column(name = "stitching_status", nullable = false, length = 40)
    private String stitchingStatus = "PENDING_REVIEW";

    @Column(name = "tailor_notes", length = 1000)
    private String tailorNotes;

    @Column(name = "estimated_price_inr", nullable = false)
    private int estimatedPriceInr;

    @Column(name = "policy_accepted_at")
    private Instant policyAcceptedAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Column(name = "cancellation_reason", length = 500)
    private String cancellationReason;

    @Column(name = "cancelled_by", length = 20)
    private String cancelledBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public String getPetName() { return petName; }
    public void setPetName(String petName) { this.petName = petName; }
    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }
    public String getBreed() { return breed; }
    public void setBreed(String breed) { this.breed = breed; }
    public String getMorphologyCut() { return morphologyCut; }
    public void setMorphologyCut(String morphologyCut) { this.morphologyCut = morphologyCut; }
    public ClothStyle getClothStyle() { return clothStyle; }
    public void setClothStyle(ClothStyle clothStyle) { this.clothStyle = clothStyle; }
    public int getNeckCm() { return neckCm; }
    public void setNeckCm(int neckCm) { this.neckCm = neckCm; }
    public int getChestCm() { return chestCm; }
    public void setChestCm(int chestCm) { this.chestCm = chestCm; }
    public int getBackLengthCm() { return backLengthCm; }
    public void setBackLengthCm(int backLengthCm) { this.backLengthCm = backLengthCm; }
    public String getPreferredSize() { return preferredSize; }
    public void setPreferredSize(String preferredSize) { this.preferredSize = preferredSize; }
    public String getEmbroideryText() { return embroideryText; }
    public void setEmbroideryText(String embroideryText) { this.embroideryText = embroideryText; }
    public String getFabricColorPreference() { return fabricColorPreference; }
    public void setFabricColorPreference(String fabricColorPreference) { this.fabricColorPreference = fabricColorPreference; }
    public String getOccasion() { return occasion; }
    public void setOccasion(String occasion) { this.occasion = occasion; }
    public String getReferencePhotoPath() { return referencePhotoPath; }
    public void setReferencePhotoPath(String referencePhotoPath) { this.referencePhotoPath = referencePhotoPath; }
    public String getStitchingStatus() { return stitchingStatus; }
    public void setStitchingStatus(String stitchingStatus) { this.stitchingStatus = stitchingStatus; }
    public String getTailorNotes() { return tailorNotes; }
    public void setTailorNotes(String tailorNotes) { this.tailorNotes = tailorNotes; }
    public int getEstimatedPriceInr() { return estimatedPriceInr; }
    public void setEstimatedPriceInr(int estimatedPriceInr) { this.estimatedPriceInr = estimatedPriceInr; }
    public Instant getPolicyAcceptedAt() { return policyAcceptedAt; }
    public void setPolicyAcceptedAt(Instant policyAcceptedAt) { this.policyAcceptedAt = policyAcceptedAt; }
    public Instant getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(Instant cancelledAt) { this.cancelledAt = cancelledAt; }
    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
    public String getCancelledBy() { return cancelledBy; }
    public void setCancelledBy(String cancelledBy) { this.cancelledBy = cancelledBy; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
