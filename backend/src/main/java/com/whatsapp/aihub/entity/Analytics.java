package com.whatsapp.aihub.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "analytics")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Analytics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Column(name = "messages_received")
    @Builder.Default
    private Integer messagesReceived = 0;

    @Column(name = "messages_sent")
    @Builder.Default
    private Integer messagesSent = 0;

    @Column(name = "ai_responses")
    @Builder.Default
    private Integer aiResponses = 0;

    @Column(name = "tokens_used")
    @Builder.Default
    private Long tokensUsed = 0L;

    @Column(name = "avg_response_time_ms")
    @Builder.Default
    private Long avgResponseTimeMs = 0L;

    @Column(name = "provider_name")
    private String providerName;

    @Column(name = "model_id")
    private String modelId;

    @Column(name = "error_count")
    @Builder.Default
    private Integer errorCount = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
