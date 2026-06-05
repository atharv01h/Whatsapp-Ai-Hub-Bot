package com.whatsapp.aihub.service;

import com.whatsapp.aihub.dto.AnalyticsDashboardDto;
import com.whatsapp.aihub.entity.Analytics;
import com.whatsapp.aihub.repository.AnalyticsRepository;
import com.whatsapp.aihub.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;
    private final MessageRepository messageRepository;
    private final SettingService settingService;

    private volatile long todayResponseTimeSum = 0;
    private volatile long todayResponseCount = 0;

    @Async
    @Transactional
    public void recordIncomingMessage() {
        getTodayAnalytics().ifPresent(a -> {
            a.setMessagesReceived(a.getMessagesReceived() + 1);
            analyticsRepository.save(a);
        });
    }

    @Async
    @Transactional
    public void recordAiResponse(long responseTimeMs) {
        todayResponseTimeSum += responseTimeMs;
        todayResponseCount++;
        getTodayAnalytics().ifPresent(a -> {
            a.setMessagesSent(a.getMessagesSent() + 1);
            a.setAiResponses(a.getAiResponses() + 1);
            a.setTokensUsed(a.getTokensUsed() + 200);
            if (todayResponseCount > 0) {
                a.setAvgResponseTimeMs(todayResponseTimeSum / todayResponseCount);
            }
            a.setProviderName(settingService.get("ai.provider", "openrouter"));
            a.setModelId(settingService.get("ai.model", ""));
            analyticsRepository.save(a);
        });
    }

    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void createDailyRecord() {
        LocalDate today = LocalDate.now();
        if (analyticsRepository.findByDate(today).isEmpty()) {
            analyticsRepository.save(Analytics.builder()
                    .date(today)
                    .providerName(settingService.get("ai.provider", "openrouter"))
                    .modelId(settingService.get("ai.model", ""))
                    .build());
        }
        todayResponseTimeSum = 0;
        todayResponseCount = 0;
    }

    private Optional<Analytics> getTodayAnalytics() {
        LocalDate today = LocalDate.now();
        Analytics analytics = analyticsRepository.findByDate(today).orElseGet(() -> {
            Analytics a = Analytics.builder()
                    .date(today)
                    .providerName(settingService.get("ai.provider", "openrouter"))
                    .modelId(settingService.get("ai.model", ""))
                    .build();
            return analyticsRepository.save(a);
        });
        return Optional.of(analytics);
    }

    public AnalyticsDashboardDto getDashboard() {
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysAgo = today.minusDays(30);
        LocalDateTime todayStart = today.atStartOfDay();

        long messagesToday = messageRepository.countSince(todayStart);
        long totalMessages = messageRepository.count();
        long aiResponsesToday = messageRepository.countAiResponsesSince(todayStart);
        long totalAiResponses = messageRepository.countAiResponsesSince(LocalDateTime.of(2000, 1, 1, 0, 0));
        Long tokensToday = messageRepository.sumTokensUsedSince(todayStart);
        Long totalTokens = messageRepository.sumTokensUsedSince(LocalDateTime.of(2000, 1, 1, 0, 0));
        Double avgResponseTime = messageRepository.avgResponseTimeSince(todayStart);

        List<Analytics> last30Days = analyticsRepository.findByDateBetweenOrderByDateAsc(thirtyDaysAgo, today);
        List<AnalyticsDashboardDto.DailyStats> dailyStats = last30Days.stream()
                .map(a -> AnalyticsDashboardDto.DailyStats.builder()
                        .date(a.getDate().toString())
                        .messagesReceived(a.getMessagesReceived())
                        .messagesSent(a.getMessagesSent())
                        .aiResponses(a.getAiResponses())
                        .tokensUsed(a.getTokensUsed())
                        .avgResponseTimeMs(a.getAvgResponseTimeMs())
                        .build())
                .collect(Collectors.toList());

        List<Object[]> activeChatsData = messageRepository.findMostActiveChats();
        List<Map<String, Object>> mostActiveChats = activeChatsData.stream().limit(5)
                .map(row -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("sessionId", row[0]);
                    m.put("messageCount", row[1]);
                    return m;
                }).collect(Collectors.toList());

        return AnalyticsDashboardDto.builder()
                .messagesToday(messagesToday)
                .totalMessages(totalMessages)
                .aiResponsesToday(aiResponsesToday)
                .totalAiResponses(totalAiResponses)
                .tokensUsedToday(tokensToday != null ? tokensToday : 0L)
                .totalTokensUsed(totalTokens != null ? totalTokens : 0L)
                .avgResponseTimeMs(avgResponseTime != null ? avgResponseTime : 0.0)
                .dailyStats(dailyStats)
                .mostActiveChats(mostActiveChats)
                .build();
    }
}
