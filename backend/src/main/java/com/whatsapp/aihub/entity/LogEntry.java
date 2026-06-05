package com.whatsapp.aihub.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Entity
@Table(name = "logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LogEntry {

    public enum LogLevel {
        DEBUG, INFO, WARN, ERROR
    }

    public enum LogCategory {
        MESSAGE_INCOMING, MESSAGE_OUTGOING, AI_REQUEST, AI_RESPONSE,
        PROVIDER_ERROR, MODEL_SWITCH, CONNECTION_EVENT, APPLICATION_ERROR,
        COMMAND, KNOWLEDGE_BASE, ANALYTICS, AI_ROUTER, CAMPAIGN
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "level", nullable = false)
    private LogLevel level;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private LogCategory category;

    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "details", columnDefinition = "TEXT")
    private String details;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "model_id")
    private String modelId;

    @Column(name = "provider_name")
    private String providerName;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
