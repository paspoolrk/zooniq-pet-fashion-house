package com.zooniq.event;

/**
 * Domain event published when a standard storefront order is created.
 */
public record OrderPlacedEvent(
        String orderNumber,
        String customerName,
        String customerPhone,
        String city,
        String pincode,
        int totalInr,
        String paymentStatus,
        String itemsSummary
) {
}
