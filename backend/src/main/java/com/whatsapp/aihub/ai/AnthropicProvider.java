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
public class AnthropicProvider implements AiProvider {

    private final String apiKey;
    private final ObjectMapper objectMapper;
    private final OkHttpClient httpClient;
    private static final String BASE_URL = "https://api.anthropic.com/v1";
    private static final String ANTHROPIC_VERSION = "2023-06-01";

    public AnthropicProvider(String apiKey) {
        this.apiKey = apiKey;
        this.objectMapper = new ObjectMapper();
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(120, TimeUnit.SECONDS)
                .build();
    }

    @Override
    public String getName() { return "anthropic"; }

    @Override
    public String chat(String systemPrompt, List<ChatMessage> history, String userMessage,
                       String modelId, double temperature, int maxTokens) {
        try {
            ObjectNode body = objectMapper.createObjectNode();
            body.put("model", modelId);
            body.put("max_tokens", maxTokens);
            body.put("temperature", temperature);
            if (systemPrompt != null && !systemPrompt.isBlank()) {
                body.put("system", systemPrompt);
            }

            ArrayNode messages = body.putArray("messages");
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
                    .url(BASE_URL + "/messages")
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", ANTHROPIC_VERSION)
                    .header("Content-Type", "application/json")
                    .post(RequestBody.create(jsonBody, MediaType.get("application/json")))
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    String errorBody = response.body() != null ? response.body().string() : "No body";
                    throw new RuntimeException("Anthropic API error " + response.code() + ": " + errorBody);
                }
                JsonNode json = objectMapper.readTree(response.body().string());
                return json.at("/content/0/text").asText();
            }
        } catch (IOException e) {
            throw new RuntimeException("Anthropic HTTP request failed: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean isAvailable() {
        return apiKey != null && !apiKey.isBlank();
    }
}
