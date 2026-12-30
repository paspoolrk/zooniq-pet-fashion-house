package com.zooniq.service.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.Map;

/**
 * Sends instant free owner alerts via Telegram Bot API when TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set.
 */
@Component
public class TelegramAlertSender implements WhatsAppSender {

    private static final Logger log = LoggerFactory.getLogger(TelegramAlertSender.class);
    private static final String TELEGRAM_API_BASE = "https://api.telegram.org";

    private final WhatsAppProperties properties;
    private final RestClient restClient;

    @Autowired
    public TelegramAlertSender(WhatsAppProperties properties) {
        this(properties, buildTimeoutRestClient());
    }

    public TelegramAlertSender(WhatsAppProperties properties, RestClient restClient) {
        this.properties = properties;
        this.restClient = restClient;
    }

    private static RestClient buildTimeoutRestClient() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout((int) Duration.ofSeconds(5).toMillis());
        requestFactory.setReadTimeout((int) Duration.ofSeconds(5).toMillis());
        return RestClient.builder().requestFactory(requestFactory).build();
    }

    @Override
    public void sendOwnerAlert(String message) {
        String token = properties.getTelegramBotToken() == null ? "" : properties.getTelegramBotToken().trim();
        String chatId = properties.getTelegramChatId() == null ? "" : properties.getTelegramChatId().trim();

        if (token.isEmpty() || chatId.isEmpty()) {
            return;
        }

        restClient.post()
                .uri(TELEGRAM_API_BASE + "/bot" + token + "/sendMessage")
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of(
                        "chat_id", chatId,
                        "text", message
                ))
                .retrieve()
                .toBodilessEntity();

        log.info("Telegram owner alert sent to chat ending in {}",
                chatId.length() <= 4 ? chatId : chatId.substring(chatId.length() - 4));
    }
}
