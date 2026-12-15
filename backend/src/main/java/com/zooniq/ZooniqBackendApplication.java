package com.zooniq;

import com.zooniq.service.notification.WhatsAppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
@EnableConfigurationProperties(WhatsAppProperties.class)
public class ZooniqBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(ZooniqBackendApplication.class, args);
	}

}
