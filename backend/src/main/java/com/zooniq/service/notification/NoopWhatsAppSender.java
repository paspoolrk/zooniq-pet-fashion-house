package com.zooniq.service.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Default no-op WhatsApp sender used in local development, CI, and tests.
 */
@Component
@ConditionalOnProperty(prefix = "app.whatsapp", name = "provider", havingValue = "noop", matchIfMissing = true)
public class NoopWhatsAppSender implements WhatsAppSender {

    private static final Logger log = LoggerFactory.getLogger(NoopWhatsAppSender.class);

    @Override
    public void sendOwnerAlert(String message) {
        log.info("[WHATSAPP-NOOP] Owner alert suppressed (provider=noop): {}", message.replace("\n", " | "));
    }
}
