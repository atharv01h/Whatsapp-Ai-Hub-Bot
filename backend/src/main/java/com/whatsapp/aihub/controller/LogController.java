package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.LogEntry;
import com.whatsapp.aihub.service.LogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {

    private final LogService logService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<LogEntry>>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size,
            @RequestParam(required = false) String level) {
        if (level != null && !level.isBlank()) {
            try {
                LogEntry.LogLevel logLevel = LogEntry.LogLevel.valueOf(level.toUpperCase());
                return ResponseEntity.ok(ApiResponse.ok(logService.getLogsByLevel(logLevel, page, size)));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Invalid log level: " + level));
            }
        }
        return ResponseEntity.ok(ApiResponse.ok(logService.getLogs(page, size)));
    }
}
