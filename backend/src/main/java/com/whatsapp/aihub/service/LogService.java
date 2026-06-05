package com.whatsapp.aihub.service;

import com.whatsapp.aihub.entity.LogEntry;
import com.whatsapp.aihub.repository.LogEntryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class LogService {

    private final LogEntryRepository logEntryRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Async
    public void info(LogEntry.LogCategory category, String message) {
        save(LogEntry.LogLevel.INFO, category, message, null, null, null, null);
    }

    @Async
    public void info(LogEntry.LogCategory category, String message, String details) {
        save(LogEntry.LogLevel.INFO, category, message, details, null, null, null);
    }

    @Async
    public void warn(LogEntry.LogCategory category, String message) {
        save(LogEntry.LogLevel.WARN, category, message, null, null, null, null);
    }

    @Async
    public void error(LogEntry.LogCategory category, String message) {
        save(LogEntry.LogLevel.ERROR, category, message, null, null, null, null);
    }

    @Async
    public void error(LogEntry.LogCategory category, String message, String details) {
        save(LogEntry.LogLevel.ERROR, category, message, details, null, null, null);
    }

    @Async
    public void logMessage(LogEntry.LogCategory category, String message, String phoneNumber, String modelId) {
        save(LogEntry.LogLevel.INFO, category, message, null, phoneNumber, modelId, null);
    }

    @Async
    public void logAi(String message, String details, String phoneNumber, String modelId, String provider) {
        save(LogEntry.LogLevel.INFO, LogEntry.LogCategory.AI_REQUEST, message, details, phoneNumber, modelId, provider);
    }

    private void save(LogEntry.LogLevel level, LogEntry.LogCategory category, String message,
                      String details, String phoneNumber, String modelId, String provider) {
        try {
            LogEntry entry = logEntryRepository.save(LogEntry.builder()
                    .level(level).category(category).message(message)
                    .details(details).phoneNumber(phoneNumber)
                    .modelId(modelId).providerName(provider).build());
            messagingTemplate.convertAndSend("/topic/logs", entry);
        } catch (Exception e) {
            log.error("Failed to save log entry", e);
        }
    }

    public Page<LogEntry> getLogs(int page, int size) {
        return logEntryRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
    }

    public Page<LogEntry> getLogsByLevel(LogEntry.LogLevel level, int page, int size) {
        return logEntryRepository.findByLevelOrderByCreatedAtDesc(level, PageRequest.of(page, size));
    }
}
