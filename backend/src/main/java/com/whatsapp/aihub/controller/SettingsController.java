package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.ai.AiProviderService;
import com.whatsapp.aihub.dto.AiSettingsDto;
import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.AiModel;
import com.whatsapp.aihub.entity.Provider;
import com.whatsapp.aihub.repository.AiModelRepository;
import com.whatsapp.aihub.repository.ProviderRepository;
import com.whatsapp.aihub.service.SettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final SettingService settingService;
    private final ProviderRepository providerRepository;
    private final AiModelRepository aiModelRepository;
    private final AiProviderService aiProviderService;

    @GetMapping("/ai")
    public ResponseEntity<ApiResponse<AiSettingsDto>> getAiSettings() {
        AiSettingsDto dto = AiSettingsDto.builder()
                .provider(settingService.get("ai.provider", "openrouter"))
                .model(settingService.get("ai.model", "openai/gpt-4o-mini"))
                .fallbackModel(settingService.get("ai.fallback.model", "openai/gpt-3.5-turbo"))
                .temperature(settingService.getDouble("ai.temperature", 0.7))
                .maxTokens(settingService.getInt("ai.max_tokens", 1024))
                .memorySize(settingService.getInt("ai.memory_size", 20))
                .systemPrompt(settingService.get("ai.system_prompt", "You are a helpful assistant."))
                .aiEnabled(settingService.getBoolean("ai.enabled", true))
                .ragEnabled(settingService.getBoolean("rag.enabled", false))
                .ragTopK(settingService.getInt("rag.top_k", 3))
                .voiceEnabled(settingService.getBoolean("voice.enabled", false))
                .imageEnabled(settingService.getBoolean("image.enabled", true))
                .build();
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/ai")
    public ResponseEntity<ApiResponse<AiSettingsDto>> saveAiSettings(@RequestBody AiSettingsDto dto) {
        if (dto.getProvider() != null) settingService.set("ai.provider", dto.getProvider());
        if (dto.getModel() != null) settingService.set("ai.model", dto.getModel());
        if (dto.getFallbackModel() != null) settingService.set("ai.fallback.model", dto.getFallbackModel());
        if (dto.getTemperature() != null) settingService.set("ai.temperature", String.valueOf(dto.getTemperature()));
        if (dto.getMaxTokens() != null) settingService.set("ai.max_tokens", String.valueOf(dto.getMaxTokens()));
        if (dto.getMemorySize() != null) settingService.set("ai.memory_size", String.valueOf(dto.getMemorySize()));
        if (dto.getSystemPrompt() != null) settingService.set("ai.system_prompt", dto.getSystemPrompt());
        if (dto.getAiEnabled() != null) settingService.set("ai.enabled", String.valueOf(dto.getAiEnabled()));
        if (dto.getRagEnabled() != null) settingService.set("rag.enabled", String.valueOf(dto.getRagEnabled()));
        if (dto.getRagTopK() != null) settingService.set("rag.top_k", String.valueOf(dto.getRagTopK()));
        if (dto.getVoiceEnabled() != null) settingService.set("voice.enabled", String.valueOf(dto.getVoiceEnabled()));
        if (dto.getImageEnabled() != null) settingService.set("image.enabled", String.valueOf(dto.getImageEnabled()));
        return getAiSettings();
    }

    @GetMapping("/providers")
    public ResponseEntity<ApiResponse<List<Provider>>> getProviders() {
        return ResponseEntity.ok(ApiResponse.ok(providerRepository.findAll()));
    }

    @PutMapping("/providers/{name}/key")
    public ResponseEntity<ApiResponse<Void>> saveApiKey(
            @PathVariable String name, @RequestBody Map<String, String> body) {
        String key = body.get("apiKey");
        settingService.set("provider." + name + ".api_key", key);
        providerRepository.findByName(name).ifPresent(p -> {
            p.setApiKey(key);
            providerRepository.save(p);
        });
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PostMapping("/providers/{name}/activate")
    public ResponseEntity<ApiResponse<Void>> activateProvider(@PathVariable String name) {
        providerRepository.findAll().forEach(p -> {
            p.setIsActive(p.getName().equals(name));
            providerRepository.save(p);
        });
        settingService.set("ai.provider", name);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/models")
    public ResponseEntity<ApiResponse<List<AiModel>>> getModels() {
        return ResponseEntity.ok(ApiResponse.ok(aiModelRepository.findByIsActiveTrue()));
    }

    @PostMapping("/models/{modelId}/primary")
    public ResponseEntity<ApiResponse<Void>> setPrimaryModel(@PathVariable String modelId) {
        aiModelRepository.findByIsPrimaryTrue().ifPresent(m -> { m.setIsPrimary(false); aiModelRepository.save(m); });
        aiModelRepository.findByModelId(modelId).ifPresent(m -> { m.setIsPrimary(true); aiModelRepository.save(m); });
        settingService.set("ai.model", modelId);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PostMapping("/models/{modelId}/fallback")
    public ResponseEntity<ApiResponse<Void>> setFallbackModel(@PathVariable String modelId) {
        aiModelRepository.findByIsFallbackTrue().ifPresent(m -> { m.setIsFallback(false); aiModelRepository.save(m); });
        aiModelRepository.findByModelId(modelId).ifPresent(m -> { m.setIsFallback(true); aiModelRepository.save(m); });
        settingService.set("ai.fallback.model", modelId);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/models/openrouter")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getOpenRouterModels() {
        String apiKey = settingService.get("provider.openrouter.api_key", "");
        List<Map<String, Object>> models = aiProviderService.fetchOpenRouterModels(apiKey);
        return ResponseEntity.ok(ApiResponse.ok(models));
    }
}
