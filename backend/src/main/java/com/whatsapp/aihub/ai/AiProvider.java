package com.whatsapp.aihub.ai;

import java.util.List;

public interface AiProvider {
    String getName();
    String chat(String systemPrompt, List<ChatMessage> history, String userMessage, String modelId, double temperature, int maxTokens);
    boolean isAvailable();

    record ChatMessage(String role, String content) {}
}
