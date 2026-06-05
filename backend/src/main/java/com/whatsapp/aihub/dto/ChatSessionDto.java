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
public class ChatSessionDto {
    private Long id;
    private String sessionId;
    private String phoneNumber;
    private String contactName;
    private String profilePictureUrl;
    private Boolean isGroup;
    private String groupName;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private Integer unreadCount;
    private Integer totalMessages;
    private Boolean aiEnabled;
    private String systemPrompt;
    private LocalDateTime createdAt;
}
