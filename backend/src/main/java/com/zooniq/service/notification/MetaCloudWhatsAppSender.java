package com.zooniq.service.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * Sends official WhatsApp Business Cloud API alerts via Meta Graph API.
 * Ready for future migration to a dedicated WhatsApp Business sender number via env vars.
 */
@Component
@ConditionalOnProperty(prefix = "app.whatsapp", name = "provider", havingValue = "meta-cloud")
public class MetaCloudWhatsAppSender implements WhatsAppSender {

    private static final Logger log = LoggerFactory.getLogger(MetaCloudWhatsAppSender.class);
    private static final String GRAPH_API_BASE = "https://graph.facebook.com/v21.0";

    private final WhatsAppProperties properties;
    private final RestClient restClient;

    @Autowired
    public MetaCloudWhatsAppSender(WhatsAppProperties properties) {
        this(properties, buildTimeoutRestClient());
    }

    public MetaCloudWhatsAppSender(WhatsAppProperties properties, RestClient restClient) {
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
        String phone = properties.getNotifyTo() == null ? "" : properties.getNotifyTo().replaceAll("[^0-9]", "");
        String phoneNumberId = properties.getMetaPhoneNumberId() == null ? "" : properties.getMetaPhoneNumberId().trim();
        String token = properties.getMetaAccessToken() == null ? "" : properties.getMetaAccessToken().trim();

        if (phone.isEmpty() || phoneNumberId.isEmpty() || token.isEmpty()) {
            log.warn("Meta Cloud WhatsApp alert skipped: recipient, phoneNumberId, or accessToken is not configured.");
            return;
        }

        Map<String, Object> payload = Map.of(
                "messaging_product", "whatsapp",
                "to", phone,
                "type", "template",
                "template", Map.of(
                        "name", properties.getMetaTemplateName(),
                        "language", Map.of("code", properties.getMetaLanguageCode()),
                        "components", List.of(
                                Map.of(
                                        "type", "body",
                                        "parameters", List.of(Map.of("type", "text", "text", message))
                                )
                        )
                )
        );

        restClient.post()
                .uri(GRAPH_API_BASE + "/" + phoneNumberId + "/messages")
                .contentType(MediaType.APPLICATION_JSON)
                .header("Authorization", "Bearer " + token)
                .body(payload)
                .retrieve()
                .toBodilessEntity();

        log.info("Meta Cloud WhatsApp alert sent to recipient ending in {}",
                phone.length() <= 4 ? phone : phone.substring(phone.length() - 4));
    }
}
