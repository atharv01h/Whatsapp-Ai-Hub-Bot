package com.whatsapp.aihub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageDto {
    private Long id;
    private String messageId;
    private String sessionId;
    private String phoneNumber;
    private String content;
    private String mediaUrl;
    private String mediaType;
    private String direction;
    private String messageType;
    private String status;
    private Boolean isAiResponse;
    private String aiModelUsed;
    private Integer tokensUsed;
    private Long responseTimeMs;
    private LocalDateTime createdAt;
}
