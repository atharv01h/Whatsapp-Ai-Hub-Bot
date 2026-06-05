package com.whatsapp.aihub.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Slf4j
public class OpenAiCompatibleProvider implements AiProvider {

    private final String name;
    private final String baseUrl;
    private final String apiKey;
    private final ObjectMapper objectMapper;
    private final OkHttpClient httpClient;

    public OpenAiCompatibleProvider(String name, String baseUrl, String apiKey) {
        this.name = name;
        this.baseUrl = baseUrl;
        this.apiKey = apiKey;
        this.objectMapper = new ObjectMapper();
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(120, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .build();
    }

    @Override
    public String getName() { return name; }

    @Override
    public String chat(String systemPrompt, List<ChatMessage> history, String userMessage,
                       String modelId, double temperature, int maxTokens) {
        try {
            ObjectNode body = objectMapper.createObjectNode();
            body.put("model", modelId);
            body.put("temperature", temperature);
            body.put("max_tokens", maxTokens);

            ArrayNode messages = body.putArray("messages");

            if (systemPrompt != null && !systemPrompt.isBlank()) {
                ObjectNode sysMsg = messages.addObject();
                sysMsg.put("role", "system");
                sysMsg.put("content", systemPrompt);
            }

            for (ChatMessage msg : history) {
                ObjectNode m = messages.addObject();
                m.put("role", msg.role());
                m.put("content", msg.content());
            }

            ObjectNode userMsg = messages.addObject();
            userMsg.put("role", "user");
            userMsg.put("content", userMessage);

            String jsonBody = objectMapper.writeValueAsString(body);

            Request request = new Request.Builder()
                    .url(baseUrl + "/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .header("HTTP-Referer", "https://whatsapp-ai-hub.local")
                    .header("X-Title", "WhatsApp AI Hub")
                    .post(RequestBody.create(jsonBody, MediaType.get("application/json")))
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    String errorBody = response.body() != null ? response.body().string() : "No body";
                    throw new RuntimeException("API error " + response.code() + ": " + errorBody);
                }
                String responseBody = response.body().string();
                JsonNode json = objectMapper.readTree(responseBody);
                return json.at("/choices/0/message/content").asText();
            }
        } catch (IOException e) {
            throw new RuntimeException("HTTP request failed: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean isAvailable() {
        return apiKey != null && !apiKey.isBlank() && baseUrl != null && !baseUrl.isBlank();
    }
}
