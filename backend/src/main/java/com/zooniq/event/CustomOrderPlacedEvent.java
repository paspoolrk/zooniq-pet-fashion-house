package com.zooniq.event;

/**
 * Domain event published when a bespoke custom stitching ticket is created.
 */
public record CustomOrderPlacedEvent(
        String ticketNumber,
        String customerName,
        String customerPhone,
        String petName,
        String species,
        String breed,
        String clothStyleName,
        int estimatedPriceInr
) {
}
