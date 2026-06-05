package com.whatsapp.aihub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableAsync
@EnableScheduling
public class WhatsAppAiHubApplication {
    public static void main(String[] args) {
        new java.io.File("./data").mkdirs();
        new java.io.File("./data/documents").mkdirs();
        new java.io.File("./data/sessions").mkdirs();
        SpringApplication.run(WhatsAppAiHubApplication.class, args);
    }
}
