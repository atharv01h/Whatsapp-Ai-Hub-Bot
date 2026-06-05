package com.whatsapp.aihub.config;

import com.whatsapp.aihub.entity.*;
import com.whatsapp.aihub.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.io.File;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final SettingRepository settingRepository;
    private final ProviderRepository providerRepository;
    private final AiModelRepository aiModelRepository;

    @Override
    public void run(String... args) {
        createDirectories();
        initializeSettings();
        initializeProviders();
        initializeModels();
        log.info("WhatsApp AI Hub initialized successfully");
    }

    private void createDirectories() {
        new File("./data").mkdirs();
        new File("./data/documents").mkdirs();
        new File("./data/sessions").mkdirs();
        log.info("Data directories created");
    }

    private void initializeSettings() {
        upsertSetting("ai.enabled", "true", "boolean", "Enable/disable AI auto-reply globally");
        upsertSetting("ai.provider", "openrouter", "string", "Active AI provider");
        upsertSetting("ai.model", "openrouter/free", "string", "Active AI model");
        upsertSetting("ai.fallback.model", "google/gemma-4-31b-it:free", "string", "Fallback model when primary fails");
        upsertSetting("ai.temperature", "0.7", "number", "Model temperature");
        upsertSetting("ai.max_tokens", "1024", "number", "Maximum tokens per response");
        upsertSetting("ai.memory_size", "20", "number", "Number of messages to remember");
        upsertSetting("ai.system_prompt", "You are a helpful AI assistant. Be concise, friendly, and helpful.", "string", "Global system prompt");
        upsertSetting("whatsapp.connected", "false", "boolean", "WhatsApp connection state");
        upsertSetting("whatsapp.phone_number", "", "string", "Connected WhatsApp phone number");
        upsertSetting("whatsapp.profile_name", "", "string", "Connected WhatsApp profile name");
        upsertSetting("rag.enabled", "false", "boolean", "Enable RAG knowledge base");
        upsertSetting("rag.top_k", "3", "number", "Number of chunks to retrieve");
        upsertSetting("voice.enabled", "false", "boolean", "Enable voice message processing");
        upsertSetting("image.enabled", "true", "boolean", "Enable image analysis");

        // Seed Business Branding & Identity Settings
        upsertSetting("branding.owner_name", "Atharv Hatwar", "string", "Owner of the business");
        upsertSetting("branding.business_name", "WhatsApp AI Hub", "string", "Business Name");
        upsertSetting("branding.business_description", "Local desktop-style WhatsApp AI platform", "string", "Business Description");
        upsertSetting("branding.business_category", "Software & Tech", "string", "Business Category");
        upsertSetting("branding.website", "http://localhost:5173", "string", "Website URL");
        upsertSetting("branding.email", "owner@whatsappaihub.local", "string", "Business Email");
        upsertSetting("branding.phone", "", "string", "Business Phone");
        upsertSetting("branding.address", "Localhost", "string", "Business Address");
        upsertSetting("branding.welcome_message", "Welcome to WhatsApp AI Hub!", "string", "Welcome Message");
        upsertSetting("branding.bot_name", "Atharv AI Assistant", "string", "Bot Display Name");
        upsertSetting("branding.bot_personality", "Helpful, professional, and concise.", "string", "Bot Personality");

        // Seed AI Router Settings
        upsertSetting("ai.router.mode", "manual", "string", "Manual or Automatic model routing");
        upsertSetting("ai.router.coding.provider", "openai", "string", "Provider for coding intent");
        upsertSetting("ai.router.coding.model", "openai/gpt-4o", "string", "Model for coding intent");
        upsertSetting("ai.router.reasoning.provider", "deepseek", "string", "Provider for reasoning intent");
        upsertSetting("ai.router.reasoning.model", "deepseek/deepseek-r1", "string", "Model for reasoning intent");
        upsertSetting("ai.router.vision.provider", "google", "string", "Provider for vision intent");
        upsertSetting("ai.router.vision.model", "google/gemini-2.5-flash", "string", "Model for vision intent");
        upsertSetting("ai.router.default.provider", "deepseek", "string", "Default provider for general chat");
        upsertSetting("ai.router.default.model", "deepseek/deepseek-chat-v3-0324", "string", "Default model for general chat");
    }

    private void upsertSetting(String key, String value, String type, String description) {
        if (!settingRepository.existsByKey(key)) {
            settingRepository.save(Setting.builder()
                    .key(key).value(value).type(type).description(description).build());
        }
    }

    private void initializeProviders() {
        List<Object[]> providers = List.of(
            new Object[]{"openrouter", "OpenRouter", "https://openrouter.ai/api/v1", true},
            new Object[]{"openai", "OpenAI", "https://api.openai.com/v1", false},
            new Object[]{"anthropic", "Anthropic Claude", "https://api.anthropic.com", false},
            new Object[]{"google", "Google Gemini", "https://generativelanguage.googleapis.com/v1beta", false},
            new Object[]{"deepseek", "DeepSeek", "https://api.deepseek.com/v1", false},
            new Object[]{"grok", "xAI Grok", "https://api.x.ai/v1", false},
            new Object[]{"nvidia", "NVIDIA NIM", "https://integrate.api.nvidia.com/v1", false},
            new Object[]{"custom", "Custom OpenAI Compatible", "", false}
        );

        for (Object[] p : providers) {
            String name = (String) p[0];
            if (providerRepository.findByName(name).isEmpty()) {
                providerRepository.save(Provider.builder()
                        .name(name)
                        .displayName((String) p[1])
                        .baseUrl((String) p[2])
                        .isActive((Boolean) p[3])
                        .isEnabled(true)
                        .supportsVision(name.equals("openrouter") || name.equals("openai") || name.equals("google") || name.equals("nvidia"))
                        .supportsStreaming(true)
                        .build());
            }
        }
    }

    private void initializeModels() {
        if (aiModelRepository.count() == 0) {
            List<AiModel> models = List.of(
                buildModel("openai/gpt-4o", "GPT-4o", "openrouter", 128000, 4096, 5.0, 15.0, true, true),
                buildModel("openai/gpt-4o-mini", "GPT-4o Mini", "openrouter", 128000, 4096, 0.15, 0.6, true, true),
                buildModel("anthropic/claude-sonnet-4-5", "Claude Sonnet 4.5", "openrouter", 200000, 8192, 3.0, 15.0, true, true),
                buildModel("anthropic/claude-opus-4", "Claude Opus 4", "openrouter", 200000, 4096, 15.0, 75.0, true, true),
                buildModel("google/gemini-2.5-pro", "Gemini 2.5 Pro", "openrouter", 1000000, 8192, 1.25, 5.0, true, false),
                buildModel("google/gemini-2.5-flash", "Gemini 2.5 Flash", "openrouter", 1000000, 8192, 0.075, 0.3, true, false),
                buildModel("deepseek/deepseek-chat-v3-0324", "DeepSeek Chat V3", "openrouter", 65536, 4096, 0.14, 0.28, false, true),
                buildModel("deepseek/deepseek-r1", "DeepSeek Reasoner R1", "openrouter", 65536, 8000, 0.55, 2.19, false, false),
                buildModel("x-ai/grok-3-beta", "Grok 3 Beta", "openrouter", 131072, 131072, 3.0, 15.0, false, false),
                buildModel("meta-llama/llama-4-maverick", "Llama 4 Maverick", "openrouter", 524288, 524288, 0.17, 0.6, true, false),
                buildModel("mistralai/mistral-large-2411", "Mistral Large", "openrouter", 131072, 4096, 2.0, 6.0, false, true),
                buildModel("qwen/qwen3-235b-a22b", "Qwen3 235B", "openrouter", 40960, 40960, 0.13, 0.6, false, false),
                // NVIDIA NIM models
                buildModel("nvidia/llama-3.1-405b-instruct", "Llama 3.1 405B Instruct (NIM)", "nvidia", 131072, 4096, 0.0, 0.0, true, true),
                buildModel("nvidia/nemotron-4-340b-instruct", "Nemotron-4 340B Instruct (NIM)", "nvidia", 4096, 4096, 0.0, 0.0, false, true),
                buildModel("nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", "Nemotron-3 Nano Omni 30B (NIM)", "nvidia", 32768, 4096, 0.0, 0.0, false, false)
            );

            for (int i = 0; i < models.size(); i++) {
                AiModel m = models.get(i);
                if (i == 0) m.setIsPrimary(true);
                if (i == 1) m.setIsFallback(true);
                aiModelRepository.save(m);
            }
        }
    }

    private AiModel buildModel(String modelId, String name, String provider, int ctx, int maxTok,
                                double inputPrice, double outputPrice, boolean vision, boolean fnCall) {
        return AiModel.builder()
                .modelId(modelId).name(name).providerName(provider)
                .contextWindow(ctx).maxTokens(maxTok)
                .inputPricePerMillion(inputPrice).outputPricePerMillion(outputPrice)
                .supportsVision(vision).supportsFunctionCalling(fnCall)
                .isActive(true).build();
    }
}
