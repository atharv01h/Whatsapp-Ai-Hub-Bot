package com.whatsapp.aihub.service;

import com.whatsapp.aihub.ai.AiProviderService;
import com.whatsapp.aihub.dto.IncomingMessageDto;
import com.whatsapp.aihub.dto.MessageDto;
import com.whatsapp.aihub.entity.*;
import com.whatsapp.aihub.exception.ResourceNotFoundException;
import com.whatsapp.aihub.rag.RagService;
import com.whatsapp.aihub.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MessageService {

    private final MessageRepository messageRepository;
    private final ChatSessionRepository chatSessionRepository;
    private final ContactRepository contactRepository;
    private final AiProviderService aiProviderService;
    private final SettingService settingService;
    private final RagService ragService;
    private final LogService logService;
    private final AnalyticsService analyticsService;
    private final SimpMessagingTemplate messagingTemplate;

    @Value("${app.whatsapp.service.url:http://localhost:3001}")
    private String whatsappServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @Async
    @Transactional
    public void handleIncomingMessage(IncomingMessageDto incoming) {
        String phoneNumber = cleanPhoneNumber(incoming.getFrom());
        String sessionId = incoming.getSessionId() != null ? incoming.getSessionId() : phoneNumber;

        // Upsert contact
        Contact contact = contactRepository.findByPhoneNumber(phoneNumber).orElseGet(() ->
                Contact.builder().phoneNumber(phoneNumber).build());
        if (incoming.getPushName() != null) contact.setPushName(incoming.getPushName());
        contact.setLastSeen(LocalDateTime.now());
        contactRepository.save(contact);

        // Upsert chat session
        ChatSession session = chatSessionRepository.findBySessionId(sessionId).orElseGet(() ->
                ChatSession.builder().sessionId(sessionId).phoneNumber(phoneNumber)
                        .contactName(incoming.getPushName()).aiEnabled(true).build());
        session.setContactName(incoming.getPushName() != null ? incoming.getPushName() : session.getContactName());
        session.setLastMessage(incoming.getContent());
        session.setLastMessageAt(LocalDateTime.now());
        session.setTotalMessages(session.getTotalMessages() + 1);
        chatSessionRepository.save(session);

        // Save incoming message
        Message message = messageRepository.save(Message.builder()
                .messageId(incoming.getMessageId())
                .sessionId(sessionId)
                .phoneNumber(phoneNumber)
                .content(incoming.getContent())
                .mediaUrl(incoming.getMediaUrl())
                .direction(Message.Direction.INCOMING)
                .messageType(parseMessageType(incoming.getType()))
                .status(Message.Status.READ)
                .build());

        analyticsService.recordIncomingMessage();
        logService.logMessage(LogEntry.LogCategory.MESSAGE_INCOMING,
                "Message from " + phoneNumber + ": " + truncate(incoming.getContent(), 100),
                phoneNumber, null);

        // Broadcast to frontend
        messagingTemplate.convertAndSend("/topic/messages/" + sessionId, toDto(message));
        messagingTemplate.convertAndSend("/topic/chats", toSessionDto(session));

        // Handle commands
        String text = incoming.getContent();
        if (text != null && text.startsWith("/")) {
            handleCommand(text.trim(), phoneNumber, sessionId, session);
            return;
        }

        // Check if AI is enabled globally and for this chat
        boolean globalAiEnabled = settingService.getBoolean("ai.enabled", true);
        if (!globalAiEnabled || !session.getAiEnabled()) return;

        // Generate AI response
        generateAndSendAiResponse(phoneNumber, sessionId, session, text, incoming);
    }

    private void handleCommand(String command, String phoneNumber, String sessionId, ChatSession session) {
        String[] parts = command.split("\\s+", 2);
        String cmd = parts[0].toLowerCase();
        String arg = parts.length > 1 ? parts[1] : "";

        logService.info(LogEntry.LogCategory.COMMAND, "Command from " + phoneNumber + ": " + command);

        String reply = switch (cmd) {
            case "/help" -> buildHelpMessage();
            case "/models" -> buildModelsMessage();
            case "/model" -> {
                if (!arg.isBlank()) {
                    settingService.set("ai.model", arg);
                    yield "✅ Model switched to: " + arg;
                }
                yield "Current model: " + settingService.get("ai.model", "unknown");
            }
            case "/provider" -> {
                if (!arg.isBlank()) {
                    settingService.set("ai.provider", arg);
                    yield "✅ Provider switched to: " + arg;
                }
                yield "Current provider: " + settingService.get("ai.provider", "unknown");
            }
            case "/ai" -> {
                if (arg.equals("on")) {
                    session.setAiEnabled(true);
                    chatSessionRepository.save(session);
                    settingService.set("ai.enabled", "true");
                    yield "✅ AI auto-reply enabled";
                } else if (arg.equals("off")) {
                    session.setAiEnabled(false);
                    chatSessionRepository.save(session);
                    settingService.set("ai.enabled", "false");
                    yield "⏸️ AI auto-reply disabled";
                }
                yield "Usage: /ai on | /ai off";
            }
            case "/status" -> buildStatusMessage();
            case "/clear" -> {
                aiProviderService.clearHistory(sessionId);
                yield "🧹 Conversation history cleared";
            }
            case "/reconnect" -> "🔄 Reconnecting WhatsApp...";
            default -> "❓ Unknown command. Type /help for available commands.";
        };

        sendReplyToWhatsApp(phoneNumber, reply);
        saveOutgoingMessage(sessionId, phoneNumber, reply, false);
    }

    private void generateAndSendAiResponse(String phoneNumber, String sessionId,
                                            ChatSession session, String userText,
                                            IncomingMessageDto incoming) {
        long startTime = System.currentTimeMillis();
        try {
            String augmentedText = userText;
            if (settingService.getBoolean("rag.enabled", false)) {
                int topK = settingService.getInt("rag.top_k", 3);
                String context = ragService.retrieveContext(userText, topK);
                if (!context.isBlank()) {
                    augmentedText = context + "\nUser question: " + userText;
                }
            }

            String modelId = settingService.get("ai.model", "openai/gpt-4o-mini");
            String response = aiProviderService.chat(sessionId, augmentedText);
            long responseTime = System.currentTimeMillis() - startTime;

            sendReplyToWhatsApp(phoneNumber, response);

            Message aiMessage = saveOutgoingMessage(sessionId, phoneNumber, response, true);
            aiMessage.setAiModelUsed(modelId);
            aiMessage.setResponseTimeMs(responseTime);
            messageRepository.save(aiMessage);

            analyticsService.recordAiResponse(responseTime);
            logService.logAi("AI response sent to " + phoneNumber,
                    "Model: " + modelId + " | Time: " + responseTime + "ms | Tokens: ~" + (response.length() / 4),
                    phoneNumber, modelId, settingService.get("ai.provider", "openrouter"));

        } catch (Exception e) {
            log.error("AI response failed for {}: {}", phoneNumber, e.getMessage(), e);
            logService.error(LogEntry.LogCategory.AI_REQUEST, "AI response failed: " + e.getMessage());
            sendReplyToWhatsApp(phoneNumber, "⚠️ Sorry, I encountered an error. Please try again.");
        }
    }

    private void sendReplyToWhatsApp(String phoneNumber, String text) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            Map<String, String> body = Map.of("to", phoneNumber, "text", text);
            restTemplate.postForObject(whatsappServiceUrl + "/api/send", new HttpEntity<>(body, headers), String.class);
        } catch (Exception e) {
            log.error("Failed to send WhatsApp reply to {}: {}", phoneNumber, e.getMessage());
        }
    }

    private Message saveOutgoingMessage(String sessionId, String phoneNumber, String content, boolean isAi) {
        Message msg = messageRepository.save(Message.builder()
                .sessionId(sessionId)
                .phoneNumber(phoneNumber)
                .content(content)
                .direction(Message.Direction.OUTGOING)
                .messageType(Message.MessageType.TEXT)
                .status(Message.Status.SENT)
                .isAiResponse(isAi)
                .build());
        messagingTemplate.convertAndSend("/topic/messages/" + sessionId, toDto(msg));
        return msg;
    }

    public List<MessageDto> getMessages(String sessionId) {
        return messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<ChatSession> getAllSessions() {
        return chatSessionRepository.findAllOrderByLastMessageAtDesc();
    }

    public ChatSession getSession(String sessionId) {
        return chatSessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("ChatSession", sessionId));
    }

    @Transactional
    public ChatSession updateSessionAi(String sessionId, boolean aiEnabled) {
        ChatSession session = getSession(sessionId);
        session.setAiEnabled(aiEnabled);
        return chatSessionRepository.save(session);
    }

    private String buildHelpMessage() {
        return """
                🤖 *WhatsApp AI Hub Commands*
                
                /help - Show this help message
                /models - List available AI models
                /model <id> - Switch to a specific model
                /provider <name> - Switch AI provider
                /ai on - Enable AI auto-reply
                /ai off - Disable AI auto-reply
                /status - Show current AI status
                /clear - Clear conversation history
                /reconnect - Reconnect WhatsApp
                """;
    }

    private String buildModelsMessage() {
        String current = settingService.get("ai.model", "unknown");
        return """
                🧠 *Available Models*
                
                OpenAI: gpt-4o, gpt-4o-mini
                Claude: anthropic/claude-sonnet-4-5, anthropic/claude-opus-4
                Gemini: google/gemini-2.5-pro, google/gemini-2.5-flash
                DeepSeek: deepseek/deepseek-chat-v3-0324, deepseek/deepseek-r1
                Grok: x-ai/grok-3-beta
                Llama: meta-llama/llama-4-maverick
                
                Current: """ + current + "\n\nUse /model <id> to switch";
    }

    private String buildStatusMessage() {
        return "🔧 *AI Status*\n" +
                "Provider: " + settingService.get("ai.provider", "unknown") + "\n" +
                "Model: " + settingService.get("ai.model", "unknown") + "\n" +
                "AI Enabled: " + settingService.get("ai.enabled", "true") + "\n" +
                "RAG: " + settingService.get("rag.enabled", "false") + "\n" +
                "Memory: Last " + settingService.get("ai.memory_size", "20") + " messages";
    }

    private Message.MessageType parseMessageType(String type) {
        if (type == null) return Message.MessageType.TEXT;
        return switch (type.toLowerCase()) {
            case "image" -> Message.MessageType.IMAGE;
            case "voice", "audio" -> Message.MessageType.VOICE;
            case "document" -> Message.MessageType.DOCUMENT;
            case "video" -> Message.MessageType.VIDEO;
            default -> Message.MessageType.TEXT;
        };
    }

    private String cleanPhoneNumber(String from) {
        if (from == null) return "unknown";
        return from.replace("@s.whatsapp.net", "").replace("@g.us", "");
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) + "..." : s;
    }

    private MessageDto toDto(Message m) {
        return MessageDto.builder()
                .id(m.getId()).messageId(m.getMessageId()).sessionId(m.getSessionId())
                .phoneNumber(m.getPhoneNumber()).content(m.getContent())
                .mediaUrl(m.getMediaUrl()).mediaType(m.getMediaType())
                .direction(m.getDirection().name())
                .messageType(m.getMessageType().name())
                .status(m.getStatus().name())
                .isAiResponse(m.getIsAiResponse())
                .aiModelUsed(m.getAiModelUsed())
                .tokensUsed(m.getTokensUsed())
                .responseTimeMs(m.getResponseTimeMs())
                .createdAt(m.getCreatedAt()).build();
    }

    private Map<String, Object> toSessionDto(ChatSession s) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("sessionId", s.getSessionId());
        m.put("phoneNumber", s.getPhoneNumber());
        m.put("contactName", s.getContactName());
        m.put("lastMessage", s.getLastMessage());
        m.put("lastMessageAt", s.getLastMessageAt());
        m.put("aiEnabled", s.getAiEnabled());
        return m;
    }
}
