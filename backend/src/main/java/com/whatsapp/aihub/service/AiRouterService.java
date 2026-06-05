package com.whatsapp.aihub.service;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiRouterService {

    private final SettingService settingService;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoutingDecision {
        private String provider;
        private String model;
        private String intent;
    }

    public RoutingDecision route(String userMessage) {
        if (userMessage == null) {
            return defaultDecision("general");
        }

        String msg = userMessage.toLowerCase();

        // 1. Coding intent
        if (containsAny(msg, "code", "programming", "java", "python", "javascript", "html", "css", "sql", "bug", "exception", "function", "class", "compiler")) {
            return RoutingDecision.builder()
                    .intent("Coding")
                    .provider(settingService.get("ai.router.coding.provider", "openai"))
                    .model(settingService.get("ai.router.coding.model", "openai/gpt-4o"))
                    .build();
        }

        // 2. Reasoning / Math / Logic intent
        if (containsAny(msg, "solve", "math", "logic", "proof", "reason", "calculate", "compare", "analyze", "explain step by step")) {
            return RoutingDecision.builder()
                    .intent("Reasoning")
                    .provider(settingService.get("ai.router.reasoning.provider", "deepseek"))
                    .model(settingService.get("ai.router.reasoning.model", "deepseek/deepseek-r1"))
                    .build();
        }

        // 3. Vision / Image related intent
        if (containsAny(msg, "image", "photo", "picture", "draw", "describe this", "ocr", "see this")) {
            return RoutingDecision.builder()
                    .intent("Vision")
                    .provider(settingService.get("ai.router.vision.provider", "google"))
                    .model(settingService.get("ai.router.vision.model", "google/gemini-2.5-flash"))
                    .build();
        }

        // 4. Default / Cheap task
        return RoutingDecision.builder()
                .intent("General/Support")
                .provider(settingService.get("ai.router.default.provider", "deepseek"))
                .model(settingService.get("ai.router.default.model", "deepseek/deepseek-chat-v3-0324"))
                .build();
    }

    private RoutingDecision defaultDecision(String intent) {
        return RoutingDecision.builder()
                .intent(intent)
                .provider(settingService.get("ai.provider", "openrouter"))
                .model(settingService.get("ai.model", "openai/gpt-4o-mini"))
                .build();
    }

    private boolean containsAny(String target, String... keywords) {
        for (String kw : keywords) {
            if (target.contains(kw)) {
                return true;
            }
        }
        return false;
    }
}
