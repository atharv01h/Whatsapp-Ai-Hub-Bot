package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.AnalyticsDashboardDto;
import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping
    public ResponseEntity<ApiResponse<AnalyticsDashboardDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getDashboard()));
    }
}
