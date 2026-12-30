package com.zooniq;

import com.zooniq.event.CustomOrderPlacedEvent;
import com.zooniq.event.OrderCancelledEvent;
import com.zooniq.event.OrderPlacedEvent;
import com.zooniq.service.notification.CallMeBotWhatsAppSender;
import com.zooniq.service.notification.MetaCloudWhatsAppSender;
import com.zooniq.service.notification.NtfyAlertSender;
import com.zooniq.service.notification.OrderNotificationListener;
import com.zooniq.service.notification.TelegramAlertSender;
import com.zooniq.service.notification.WhatsAppProperties;
import com.zooniq.service.notification.WhatsAppSender;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class WhatsAppNotificationTests {

    @Test
    void callMeBotSenderSendsExpectedQueryParams() {
        WhatsAppProperties props = new WhatsAppProperties();
        props.setProvider("callmebot");
        props.setNotifyTo("+91 82170 52697");
        props.setCallmebotApiKey("test-key-123");

        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        server.expect(requestTo(containsString("https://api.callmebot.com/whatsapp.php")))
                .andExpect(method(HttpMethod.GET))
                .andExpect(queryParam("phone", "918217052697"))
                .andExpect(queryParam("apikey", "test-key-123"))
                .andExpect(queryParam("text", "ZOONIQ%20NEW%20ORDER:%20ZNQ-2026-1001"))
                .andRespond(withSuccess("Message queued", MediaType.TEXT_PLAIN));

        CallMeBotWhatsAppSender sender = new CallMeBotWhatsAppSender(props, builder.build());
        sender.sendOwnerAlert("ZOONIQ NEW ORDER: ZNQ-2026-1001");

        server.verify();
    }

    @Test
    void metaCloudSenderSendsBearerTokenAndTemplatePayload() {
        WhatsAppProperties props = new WhatsAppProperties();
        props.setProvider("meta-cloud");
        props.setNotifyTo("918217052697");
        props.setMetaPhoneNumberId("1234567890");
        props.setMetaAccessToken("meta-secret-token");
        props.setMetaTemplateName("zooniq_order_alert");

        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        server.expect(requestTo("https://graph.facebook.com/v21.0/1234567890/messages"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer meta-secret-token"))
                .andExpect(content().string(containsString("zooniq_order_alert")))
                .andExpect(content().string(containsString("918217052697")))
                .andRespond(withSuccess("{\"messages\":[{\"id\":\"wamid.1\"}]}", MediaType.APPLICATION_JSON));

        MetaCloudWhatsAppSender sender = new MetaCloudWhatsAppSender(props, builder.build());
        sender.sendOwnerAlert("Order ZNQ-2026-1001 placed");

        server.verify();
    }

    @Test
    void listenerFormatsEventsAndSwallowsProviderFailures() {
        AtomicReference<String> captured = new AtomicReference<>();
        OrderNotificationListener listener = new OrderNotificationListener(captured::set);

        listener.onOrderPlaced(new OrderPlacedEvent(
                "ZNQ-2026-2001", "Aarav", "+919876543210", "Bengaluru", "560001",
                2499, "PENDING_UPI", "- Royal Sherwani (L, Emerald) x1"));
        assertThat(captured.get()).contains("ZNQ-2026-2001", "Aarav", "Rs.2499", "Royal Sherwani");

        listener.onCustomOrderPlaced(new CustomOrderPlacedEvent(
                "ZNQ-CUST-3001", "Meera", "+919811112222", "Simba", "DOG",
                "Golden Retriever", "Banarasi Sherwani", 3299));
        assertThat(captured.get()).contains("ZNQ-CUST-3001", "Simba", "Banarasi Sherwani", "Rs.3299");

        listener.onOrderCancelled(new OrderCancelledEvent(
                "ZNQ-2026-2001", "STANDARD", "Aarav", "+919876543210", "Changed size"));
        assertThat(captured.get()).contains("CANCELLED", "ZNQ-2026-2001", "Changed size");

        WhatsAppSender failingSender = msg -> {
            throw new RuntimeException("CallMeBot 500");
        };
        OrderNotificationListener resilientListener = new OrderNotificationListener(failingSender);
        assertThatCode(() -> resilientListener.onOrderPlaced(new OrderPlacedEvent(
                "ZNQ-2026-2002", "Test", "+919800000000", "Pune", "411001",
                999, "PENDING_UPI", "- Kurta x1")))
                .doesNotThrowAnyException();
    }

    @Test
    void telegramAndNtfySendersPostExpectedPayloads() {
        WhatsAppProperties props = new WhatsAppProperties();
        props.setTelegramBotToken("12345:ABC-TEST");
        props.setTelegramChatId("99887766");
        props.setNtfyTopic("zooniq-test-topic");

        RestClient.Builder tgBuilder = RestClient.builder();
        MockRestServiceServer tgServer = MockRestServiceServer.bindTo(tgBuilder).build();
        tgServer.expect(requestTo("https://api.telegram.org/bot12345:ABC-TEST/sendMessage"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(containsString("99887766")))
                .andExpect(content().string(containsString("ZNQ-2026-4001")))
                .andRespond(withSuccess("{\"ok\":true}", MediaType.APPLICATION_JSON));

        new TelegramAlertSender(props, tgBuilder.build())
                .sendOwnerAlert("ZOONIQ NEW ORDER: ZNQ-2026-4001");
        tgServer.verify();

        RestClient.Builder ntfyBuilder = RestClient.builder();
        MockRestServiceServer ntfyServer = MockRestServiceServer.bindTo(ntfyBuilder).build();
        ntfyServer.expect(requestTo("https://ntfy.sh/zooniq-test-topic"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Title", "ZOONIQ Atelier Order Alert"))
                .andExpect(header("Priority", "high"))
                .andExpect(content().string(containsString("ZNQ-2026-4001")))
                .andRespond(withSuccess("{\"id\":\"1\"}", MediaType.APPLICATION_JSON));

        new NtfyAlertSender(props, ntfyBuilder.build())
                .sendOwnerAlert("ZOONIQ NEW ORDER: ZNQ-2026-4001");
        ntfyServer.verify();
    }
}
