package com.zooniq.service.notification;

/**
 * Pluggable transport for sending owner WhatsApp notifications.
 */
public interface WhatsAppSender {

    /**
     * Sends a plain-text WhatsApp alert to the configured recipient.
     *
     * @param message alert body
     */
    void sendOwnerAlert(String message);
}
