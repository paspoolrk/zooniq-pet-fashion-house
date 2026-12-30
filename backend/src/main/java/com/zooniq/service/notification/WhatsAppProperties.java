package com.zooniq.service.notification;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration properties for server-side WhatsApp order alerts.
 */
@ConfigurationProperties(prefix = "app.whatsapp")
public class WhatsAppProperties {

    /**
     * Provider implementation: noop, callmebot, or meta-cloud.
     */
    private String provider = "noop";

    /**
     * Owner WhatsApp phone number in international format without '+' (e.g. 918217052697).
     */
    private String notifyTo = "918217052697";

    private String callmebotApiKey = "";
    private String metaPhoneNumberId = "";
    private String metaAccessToken = "";
    private String metaTemplateName = "zooniq_order_alert";
    private String metaLanguageCode = "en";
    private String telegramBotToken = "";
    private String telegramChatId = "";
    private String ntfyServerUrl = "https://ntfy.sh";
    private String ntfyTopic = "";

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getNotifyTo() {
        return notifyTo;
    }

    public void setNotifyTo(String notifyTo) {
        this.notifyTo = notifyTo;
    }

    public String getCallmebotApiKey() {
        return callmebotApiKey;
    }

    public void setCallmebotApiKey(String callmebotApiKey) {
        this.callmebotApiKey = callmebotApiKey;
    }

    public String getMetaPhoneNumberId() {
        return metaPhoneNumberId;
    }

    public void setMetaPhoneNumberId(String metaPhoneNumberId) {
        this.metaPhoneNumberId = metaPhoneNumberId;
    }

    public String getMetaAccessToken() {
        return metaAccessToken;
    }

    public void setMetaAccessToken(String metaAccessToken) {
        this.metaAccessToken = metaAccessToken;
    }

    public String getMetaTemplateName() {
        return metaTemplateName;
    }

    public void setMetaTemplateName(String metaTemplateName) {
        this.metaTemplateName = metaTemplateName;
    }

    public String getMetaLanguageCode() {
        return metaLanguageCode;
    }

    public void setMetaLanguageCode(String metaLanguageCode) {
        this.metaLanguageCode = metaLanguageCode;
    }

    public String getTelegramBotToken() {
        return telegramBotToken;
    }

    public void setTelegramBotToken(String telegramBotToken) {
        this.telegramBotToken = telegramBotToken;
    }

    public String getTelegramChatId() {
        return telegramChatId;
    }

    public void setTelegramChatId(String telegramChatId) {
        this.telegramChatId = telegramChatId;
    }

    public String getNtfyServerUrl() {
        return ntfyServerUrl;
    }

    public void setNtfyServerUrl(String ntfyServerUrl) {
        this.ntfyServerUrl = ntfyServerUrl;
    }

    public String getNtfyTopic() {
        return ntfyTopic;
    }

    public void setNtfyTopic(String ntfyTopic) {
        this.ntfyTopic = ntfyTopic;
    }
}
