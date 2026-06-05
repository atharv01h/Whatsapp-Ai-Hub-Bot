package com.whatsapp.aihub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiSettingsDto {
    private String provider;
    private String apiKey;
    private String baseUrl;
    private String model;
    private String fallbackModel;
    private Double temperature;
    private Integer maxTokens;
    private Integer memorySize;
    private String systemPrompt;
    private Boolean aiEnabled;
    private Boolean ragEnabled;
    private Integer ragTopK;
    private Boolean voiceEnabled;
    private Boolean imageEnabled;
}
