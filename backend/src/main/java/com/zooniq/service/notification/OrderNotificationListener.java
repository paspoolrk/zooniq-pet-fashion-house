package com.zooniq.service.notification;

import com.zooniq.event.CustomOrderPlacedEvent;
import com.zooniq.event.OrderCancelledEvent;
import com.zooniq.event.OrderPlacedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.List;

/**
 * Listens for committed order lifecycle events and dispatches owner alerts asynchronously
 * across all configured channels (WhatsApp, Telegram, ntfy.sh).
 */
@Component
public class OrderNotificationListener {

    private static final Logger log = LoggerFactory.getLogger(OrderNotificationListener.class);

    private final List<WhatsAppSender> alertSenders;

    @Autowired
    public OrderNotificationListener(List<WhatsAppSender> alertSenders) {
        this.alertSenders = alertSenders;
    }

    public OrderNotificationListener(WhatsAppSender singleSender) {
        this(List.of(singleSender));
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderPlaced(OrderPlacedEvent event) {
        String message = "ZOONIQ NEW ORDER: " + event.orderNumber() + "\n"
                + "Customer: " + event.customerName() + " (" + event.customerPhone() + ")\n"
                + "Location: " + event.city() + " - " + event.pincode() + "\n"
                + "Total: Rs." + event.totalInr() + " (" + event.paymentStatus() + ")\n"
                + "Items:\n" + event.itemsSummary().trim();
        sendSafely("order " + event.orderNumber(), message);
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCustomOrderPlaced(CustomOrderPlacedEvent event) {
        String message = "ZOONIQ NEW BESPOKE REQUEST: " + event.ticketNumber() + "\n"
                + "Customer: " + event.customerName() + " (" + event.customerPhone() + ")\n"
                + "Pet: " + event.petName() + " (" + event.species() + " - " + event.breed() + ")\n"
                + "Style: " + event.clothStyleName() + "\n"
                + "Est. Price: Rs." + event.estimatedPriceInr();
        sendSafely("bespoke ticket " + event.ticketNumber(), message);
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderCancelled(OrderCancelledEvent event) {
        String message = "ZOONIQ ORDER CANCELLED (" + event.orderType() + "): " + event.referenceNumber() + "\n"
                + "Customer: " + event.customerName() + " (" + event.customerPhone() + ")\n"
                + "Reason: " + event.reason();
        sendSafely("cancellation " + event.referenceNumber(), message);
    }

    private void sendSafely(String contextLabel, String message) {
        for (WhatsAppSender sender : alertSenders) {
            try {
                sender.sendOwnerAlert(message);
            } catch (Exception ex) {
                log.warn("Failed to send alert via {} for {}: {}",
                        sender.getClass().getSimpleName(), contextLabel, ex.getMessage());
            }
        }
    }
}
