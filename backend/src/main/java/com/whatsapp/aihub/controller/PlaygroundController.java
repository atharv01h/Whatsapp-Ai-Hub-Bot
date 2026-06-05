package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.ai.AiProvider;
import com.whatsapp.aihub.ai.AiProviderService;
import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.AiModel;
import com.whatsapp.aihub.repository.AiModelRepository;
import com.whatsapp.aihub.service.SettingService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/api/playground")
@RequiredArgsConstructor
@Slf4j
public class PlaygroundController {

    private final AiProviderService aiProviderService;
    private final AiModelRepository aiModelRepository;
    private final SettingService settingService;
    private final ExecutorService executorService = Executors.newFixedThreadPool(10);

    @Data
    public static class CompareRequest {
        private String prompt;
        private List<String> models;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CompareResult {
        private String modelId;
        private String modelName;
        private String provider;
        private String response;
        private long responseTimeMs;
        private int tokensUsed;
        private double estimatedCost;
    }

    @PostMapping("/compare")
    public ResponseEntity<ApiResponse<List<CompareResult>>> compareModels(@RequestBody CompareRequest request) {
        if (request.getModels() == null || request.getModels().isEmpty() || request.getPrompt() == null) {
            return ResponseEntity.ok(ApiResponse.ok(Collections.emptyList()));
        }

        List<CompletableFuture<CompareResult>> futures = new ArrayList<>();

        for (String modelId : request.getModels()) {
            futures.add(CompletableFuture.supplyAsync(() -> {
                long start = System.currentTimeMillis();
                try {
                    // Resolve model provider
                    Optional<AiModel> dbModel = aiModelRepository.findByModelId(modelId);
                    String providerName = dbModel.map(AiModel::getProviderName).orElse("openrouter");
                    String modelName = dbModel.map(AiModel::getName).orElse(modelId);
                    String apiKey = settingService.get("provider." + providerName + ".api_key", "");

                    AiProvider provider = aiProviderService.buildProvider(providerName, apiKey);
                    String response = provider.chat(
                            "You are a helpful assistant comparing model outputs.",
                            Collections.emptyList(),
                            request.getPrompt(),
                            modelId,
                            0.7,
                            512
                    );

                    long duration = System.currentTimeMillis() - start;

                    // Rough token estimation: 1 word = 1.3 tokens
                    int inputTokens = (int) (request.getPrompt().split("\\s+").length * 1.3);
                    int outputTokens = (int) (response.split("\\s+").length * 1.3);
                    int totalTokens = inputTokens + outputTokens;

                    // Cost computation
                    double inputPrice = dbModel.map(AiModel::getInputPricePerMillion).orElse(0.0);
                    double outputPrice = dbModel.map(AiModel::getOutputPricePerMillion).orElse(0.0);
                    double cost = ((inputTokens * inputPrice) + (outputTokens * outputPrice)) / 1000000.0;

                    return CompareResult.builder()
                            .modelId(modelId)
                            .modelName(modelName)
                            .provider(providerName)
                            .response(response)
                            .responseTimeMs(duration)
                            .tokensUsed(totalTokens)
                            .estimatedCost(cost)
                            .build();

                } catch (Exception e) {
                    log.error("Playground comparison failed for model {}: {}", modelId, e.getMessage());
                    return CompareResult.builder()
                            .modelId(modelId)
                            .modelName(modelId)
                            .provider("N/A")
                            .response("Error: " + e.getMessage())
                            .responseTimeMs(System.currentTimeMillis() - start)
                            .tokensUsed(0)
                            .estimatedCost(0.0)
                            .build();
                }
            }, executorService));
        }

        // Wait for all completions
        CompletableFuture.allOf(futures.toArray(new CompletableFuture[0])).join();

        List<CompareResult> results = new ArrayList<>();
        for (CompletableFuture<CompareResult> f : futures) {
            try {
                results.add(f.get());
            } catch (Exception e) {
                // Ignore failed futures, handled internally
            }
        }

        return ResponseEntity.ok(ApiResponse.ok(results));
    }
}
