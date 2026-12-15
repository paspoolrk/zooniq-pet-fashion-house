package com.zooniq.service.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.Duration;

/**
 * Sends free personal owner alerts via CallMeBot WhatsApp API.
 * Requires activating the recipient number once with CallMeBot and setting WHATSAPP_CALLMEBOT_API_KEY.
 */
@Component
@ConditionalOnProperty(prefix = "app.whatsapp", name = "provider", havingValue = "callmebot")
public class CallMeBotWhatsAppSender implements WhatsAppSender {

    private static final Logger log = LoggerFactory.getLogger(CallMeBotWhatsAppSender.class);
    private static final String CALLMEBOT_ENDPOINT = "https://api.callmebot.com/whatsapp.php";

    private final WhatsAppProperties properties;
    private final RestClient restClient;

    @Autowired
    public CallMeBotWhatsAppSender(WhatsAppProperties properties) {
        this(properties, buildTimeoutRestClient());
    }

    public CallMeBotWhatsAppSender(WhatsAppProperties properties, RestClient restClient) {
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
        String phone = normalizePhoneDigits(properties.getNotifyTo());
        String apiKey = properties.getCallmebotApiKey() == null ? "" : properties.getCallmebotApiKey().trim();

        if (phone.isEmpty() || apiKey.isEmpty()) {
            log.warn("CallMeBot WhatsApp alert skipped: notifyTo or callmebotApiKey is not configured.");
            return;
        }

        URI uri = UriComponentsBuilder.fromUriString(CALLMEBOT_ENDPOINT)
                .queryParam("phone", phone)
                .queryParam("text", message)
                .queryParam("apikey", apiKey)
                .encode()
                .build()
                .toUri();

        restClient.get()
                .uri(uri)
                .retrieve()
                .toBodilessEntity();

        log.info("CallMeBot WhatsApp owner alert sent to recipient ending in {}", tailDigits(phone));
    }

    private String normalizePhoneDigits(String raw) {
        return raw == null ? "" : raw.replaceAll("[^0-9]", "");
    }

    private String tailDigits(String digits) {
        return digits.length() <= 4 ? digits : digits.substring(digits.length() - 4);
    }
}
