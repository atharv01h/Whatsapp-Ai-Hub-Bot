package com.whatsapp.aihub.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Entity
@Table(name = "broadcast_campaigns")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BroadcastCampaign {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(name = "schedule_type")
    @Builder.Default
    private String scheduleType = "IMMEDIATE"; // IMMEDIATE, SCHEDULED, RECURRING

    @Column(name = "scheduled_time")
    private LocalDateTime scheduledTime;

    @Column(name = "status")
    @Builder.Default
    private String status = "DRAFT"; // DRAFT, SENDING, COMPLETED, FAILED

    @Column(name = "delivered_count")
    @Builder.Default
    private Integer deliveredCount = 0;

    @Column(name = "read_count")
    @Builder.Default
    private Integer readCount = 0;

    @Column(name = "replied_count")
    @Builder.Default
    private Integer repliedCount = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
