package com.whatsapp.aihub.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Entity
@Table(name = "models")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "model_id", nullable = false)
    private String modelId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "provider_name", nullable = false)
    private String providerName;

    @Column(name = "context_window")
    private Integer contextWindow;

    @Column(name = "max_tokens")
    private Integer maxTokens;

    @Column(name = "input_price_per_million")
    private Double inputPricePerMillion;

    @Column(name = "output_price_per_million")
    private Double outputPricePerMillion;

    @Column(name = "supports_vision")
    @Builder.Default
    private Boolean supportsVision = false;

    @Column(name = "supports_function_calling")
    @Builder.Default
    private Boolean supportsFunctionCalling = false;

    @Column(name = "is_primary")
    @Builder.Default
    private Boolean isPrimary = false;

    @Column(name = "is_fallback")
    @Builder.Default
    private Boolean isFallback = false;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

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
