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
public class GeminiProvider implements AiProvider {

    private final String apiKey;
    private final ObjectMapper objectMapper;
    private final OkHttpClient httpClient;
    private static final String BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

    public GeminiProvider(String apiKey) {
        this.apiKey = apiKey;
        this.objectMapper = new ObjectMapper();
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(120, TimeUnit.SECONDS)
                .build();
    }

    @Override
    public String getName() { return "google"; }

    @Override
    public String chat(String systemPrompt, List<ChatMessage> history, String userMessage,
                       String modelId, double temperature, int maxTokens) {
        try {
            String geminiModel = modelId.contains("/") ? modelId.split("/")[1] : modelId;
            String url = BASE_URL + "/" + geminiModel + ":generateContent?key=" + apiKey;

            ObjectNode body = objectMapper.createObjectNode();
            ArrayNode contents = body.putArray("contents");

            if (systemPrompt != null && !systemPrompt.isBlank()) {
                ObjectNode sysContent = contents.addObject();
                sysContent.put("role", "user");
                ArrayNode sysParts = sysContent.putArray("parts");
                sysParts.addObject().put("text", "[System]: " + systemPrompt);
                ObjectNode sysReply = contents.addObject();
                sysReply.put("role", "model");
                sysReply.putArray("parts").addObject().put("text", "Understood.");
            }

            for (ChatMessage msg : history) {
                ObjectNode content = contents.addObject();
                content.put("role", msg.role().equals("assistant") ? "model" : "user");
                content.putArray("parts").addObject().put("text", msg.content());
            }

            ObjectNode userContent = contents.addObject();
            userContent.put("role", "user");
            userContent.putArray("parts").addObject().put("text", userMessage);

            ObjectNode genConfig = body.putObject("generationConfig");
            genConfig.put("temperature", temperature);
            genConfig.put("maxOutputTokens", maxTokens);

            String jsonBody = objectMapper.writeValueAsString(body);
            Request request = new Request.Builder()
                    .url(url)
                    .header("Content-Type", "application/json")
                    .post(RequestBody.create(jsonBody, MediaType.get("application/json")))
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    String errorBody = response.body() != null ? response.body().string() : "No body";
                    throw new RuntimeException("Gemini API error " + response.code() + ": " + errorBody);
                }
                JsonNode json = objectMapper.readTree(response.body().string());
                return json.at("/candidates/0/content/parts/0/text").asText();
            }
        } catch (IOException e) {
            throw new RuntimeException("Gemini HTTP request failed: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean isAvailable() {
        return apiKey != null && !apiKey.isBlank();
    }
}
