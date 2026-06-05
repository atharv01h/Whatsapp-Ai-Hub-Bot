package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.service.SettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class BrandingSettingsController {

    private final SettingService settingService;

    @GetMapping("/branding")
    public ResponseEntity<ApiResponse<Map<String, String>>> getBranding() {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("ownerName", settingService.get("branding.owner_name", "Atharv Hatwar"));
        m.put("businessName", settingService.get("branding.business_name", "WhatsApp AI Hub"));
        m.put("businessDescription", settingService.get("branding.business_description", "Local desktop-style WhatsApp AI platform"));
        m.put("businessCategory", settingService.get("branding.business_category", "Software & Tech"));
        m.put("website", settingService.get("branding.website", "http://localhost:5173"));
        m.put("email", settingService.get("branding.email", "owner@whatsappaihub.local"));
        m.put("phone", settingService.get("branding.phone", ""));
        m.put("address", settingService.get("branding.address", "Localhost"));
        m.put("welcomeMessage", settingService.get("branding.welcome_message", "Welcome to WhatsApp AI Hub!"));
        m.put("botName", settingService.get("branding.bot_name", "Atharv AI Assistant"));
        m.put("botPersonality", settingService.get("branding.bot_personality", "Helpful, professional, and concise."));
        return ResponseEntity.ok(ApiResponse.ok(m));
    }

    @PutMapping("/branding")
    public ResponseEntity<ApiResponse<Map<String, String>>> saveBranding(@RequestBody Map<String, String> body) {
        if (body.containsKey("ownerName")) settingService.set("branding.owner_name", body.get("ownerName"));
        if (body.containsKey("businessName")) settingService.set("branding.business_name", body.get("businessName"));
        if (body.containsKey("businessDescription")) settingService.set("branding.business_description", body.get("businessDescription"));
        if (body.containsKey("businessCategory")) settingService.set("branding.business_category", body.get("businessCategory"));
        if (body.containsKey("website")) settingService.set("branding.website", body.get("website"));
        if (body.containsKey("email")) settingService.set("branding.email", body.get("email"));
        if (body.containsKey("phone")) settingService.set("branding.phone", body.get("phone"));
        if (body.containsKey("address")) settingService.set("branding.address", body.get("address"));
        if (body.containsKey("welcomeMessage")) settingService.set("branding.welcome_message", body.get("welcomeMessage"));
        if (body.containsKey("botName")) settingService.set("branding.bot_name", body.get("botName"));
        if (body.containsKey("botPersonality")) settingService.set("branding.bot_personality", body.get("botPersonality"));
        return getBranding();
    }

    @GetMapping("/router")
    public ResponseEntity<ApiResponse<Map<String, String>>> getRouterSettings() {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("mode", settingService.get("ai.router.mode", "manual"));
        m.put("codingProvider", settingService.get("ai.router.coding.provider", "openai"));
        m.put("codingModel", settingService.get("ai.router.coding.model", "openai/gpt-4o"));
        m.put("reasoningProvider", settingService.get("ai.router.reasoning.provider", "deepseek"));
        m.put("reasoningModel", settingService.get("ai.router.reasoning.model", "deepseek/deepseek-r1"));
        m.put("visionProvider", settingService.get("ai.router.vision.provider", "google"));
        m.put("visionModel", settingService.get("ai.router.vision.model", "google/gemini-2.5-flash"));
        m.put("defaultProvider", settingService.get("ai.router.default.provider", "deepseek"));
        m.put("defaultModel", settingService.get("ai.router.default.model", "deepseek/deepseek-chat-v3-0324"));
        return ResponseEntity.ok(ApiResponse.ok(m));
    }

    @PutMapping("/router")
    public ResponseEntity<ApiResponse<Map<String, String>>> saveRouterSettings(@RequestBody Map<String, String> body) {
        if (body.containsKey("mode")) settingService.set("ai.router.mode", body.get("mode"));
        if (body.containsKey("codingProvider")) settingService.set("ai.router.coding.provider", body.get("codingProvider"));
        if (body.containsKey("codingModel")) settingService.set("ai.router.coding.model", body.get("codingModel"));
        if (body.containsKey("reasoningProvider")) settingService.set("ai.router.reasoning.provider", body.get("reasoningProvider"));
        if (body.containsKey("reasoningModel")) settingService.set("ai.router.reasoning.model", body.get("reasoningModel"));
        if (body.containsKey("visionProvider")) settingService.set("ai.router.vision.provider", body.get("visionProvider"));
        if (body.containsKey("visionModel")) settingService.set("ai.router.vision.model", body.get("visionModel"));
        if (body.containsKey("defaultProvider")) settingService.set("ai.router.default.provider", body.get("defaultProvider"));
        if (body.containsKey("defaultModel")) settingService.set("ai.router.default.model", body.get("defaultModel"));
        return getRouterSettings();
    }
}
