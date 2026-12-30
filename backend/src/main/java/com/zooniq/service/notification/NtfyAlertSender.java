package com.zooniq.service.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/**
 * Sends instant free mobile push notifications via ntfy.sh when NTFY_TOPIC is set.
 */
@Component
public class NtfyAlertSender implements WhatsAppSender {

    private static final Logger log = LoggerFactory.getLogger(NtfyAlertSender.class);

    private final WhatsAppProperties properties;
    private final RestClient restClient;

    @Autowired
    public NtfyAlertSender(WhatsAppProperties properties) {
        this(properties, buildTimeoutRestClient());
    }

    public NtfyAlertSender(WhatsAppProperties properties, RestClient restClient) {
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
        String topic = properties.getNtfyTopic() == null ? "" : properties.getNtfyTopic().trim().replaceAll("^/+", "");
        if (topic.isEmpty()) {
            return;
        }

        String baseUrl = properties.getNtfyServerUrl() == null || properties.getNtfyServerUrl().isBlank()
                ? "https://ntfy.sh"
                : properties.getNtfyServerUrl().trim().replaceAll("/+$", "");

        restClient.post()
                .uri(baseUrl + "/" + topic)
                .contentType(MediaType.TEXT_PLAIN)
                .header("Title", "ZOONIQ Atelier Order Alert")
                .header("Priority", "high")
                .body(message)
                .retrieve()
                .toBodilessEntity();

        log.info("ntfy.sh owner alert dispatched");
    }
}
