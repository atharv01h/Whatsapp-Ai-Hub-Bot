package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.dto.ChatSessionDto;
import com.whatsapp.aihub.dto.MessageDto;
import com.whatsapp.aihub.entity.ChatSession;
import com.whatsapp.aihub.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chats")
@RequiredArgsConstructor
public class ChatController {

    private final MessageService messageService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ChatSessionDto>>> getAllChats() {
        List<ChatSessionDto> sessions = messageService.getAllSessions().stream()
                .map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(sessions));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<ApiResponse<ChatSessionDto>> getChat(@PathVariable String sessionId) {
        return ResponseEntity.ok(ApiResponse.ok(toDto(messageService.getSession(sessionId))));
    }

    @GetMapping("/{sessionId}/messages")
    public ResponseEntity<ApiResponse<List<MessageDto>>> getMessages(@PathVariable String sessionId) {
        return ResponseEntity.ok(ApiResponse.ok(messageService.getMessages(sessionId)));
    }

    @PatchMapping("/{sessionId}/ai")
    public ResponseEntity<ApiResponse<ChatSessionDto>> toggleAi(
            @PathVariable String sessionId,
            @RequestBody Map<String, Boolean> body) {
        ChatSession updated = messageService.updateSessionAi(sessionId, body.get("aiEnabled"));
        return ResponseEntity.ok(ApiResponse.ok("AI setting updated", toDto(updated)));
    }

    private ChatSessionDto toDto(ChatSession s) {
        return ChatSessionDto.builder()
                .id(s.getId()).sessionId(s.getSessionId())
                .phoneNumber(s.getPhoneNumber()).contactName(s.getContactName())
                .isGroup(s.getIsGroup()).groupName(s.getGroupName())
                .lastMessage(s.getLastMessage()).lastMessageAt(s.getLastMessageAt())
                .unreadCount(s.getUnreadCount()).totalMessages(s.getTotalMessages())
                .aiEnabled(s.getAiEnabled()).systemPrompt(s.getSystemPrompt())
                .createdAt(s.getCreatedAt()).build();
    }
}
