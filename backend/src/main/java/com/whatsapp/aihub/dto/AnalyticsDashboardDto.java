package com.whatsapp.aihub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDashboardDto {
    private Long messagesToday;
    private Long totalMessages;
    private Long aiResponsesToday;
    private Long totalAiResponses;
    private Long tokensUsedToday;
    private Long totalTokensUsed;
    private Double avgResponseTimeMs;
    private List<DailyStats> dailyStats;
    private List<Map<String, Object>> mostActiveChats;
    private Map<String, Long> modelUsage;
    private Map<String, Long> providerUsage;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyStats {
        private String date;
        private Integer messagesReceived;
        private Integer messagesSent;
        private Integer aiResponses;
        private Long tokensUsed;
        private Long avgResponseTimeMs;
    }
}
