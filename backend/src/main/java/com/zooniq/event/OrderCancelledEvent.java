package com.zooniq.event;

/**
 * Domain event published when a customer cancels a standard or bespoke order.
 */
public record OrderCancelledEvent(
        String referenceNumber,
        String orderType,
        String customerName,
        String customerPhone,
        String reason
) {
}
