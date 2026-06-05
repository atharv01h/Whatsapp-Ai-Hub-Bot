package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.BroadcastCampaign;
import com.whatsapp.aihub.entity.Contact;
import com.whatsapp.aihub.repository.BroadcastCampaignRepository;
import com.whatsapp.aihub.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
@Slf4j
public class CampaignController {

    private final BroadcastCampaignRepository campaignRepository;
    private final ContactRepository contactRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ExecutorService executorService = Executors.newCachedThreadPool();

    @Value("${app.whatsapp.service.url:http://localhost:3001}")
    private String whatsappServiceUrl;

    @GetMapping
    public ResponseEntity<ApiResponse<List<BroadcastCampaign>>> getAllCampaigns() {
        return ResponseEntity.ok(ApiResponse.ok(campaignRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BroadcastCampaign>> createCampaign(@RequestBody BroadcastCampaign campaign) {
        if (campaign.getStatus() == null) campaign.setStatus("DRAFT");
        if (campaign.getScheduleType() == null) campaign.setScheduleType("IMMEDIATE");
        BroadcastCampaign saved = campaignRepository.save(campaign);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PostMapping("/{id}/send")
    public ResponseEntity<ApiResponse<BroadcastCampaign>> triggerCampaign(@PathVariable Long id) {
        return campaignRepository.findById(id).map(campaign -> {
            campaign.setStatus("SENDING");
            campaignRepository.save(campaign);

            List<Contact> contacts = contactRepository.findAll();

            // Run async broadcast to prevent blocking API response
            executorService.submit(() -> {
                int delivered = 0;
                for (Contact c : contacts) {
                    try {
                        HttpHeaders headers = new HttpHeaders();
                        headers.setContentType(MediaType.APPLICATION_JSON);
                        Map<String, String> body = Map.of("to", c.getPhoneNumber(), "text", campaign.getContent());
                        restTemplate.postForObject(whatsappServiceUrl + "/api/send", new HttpEntity<>(body, headers), String.class);
                        delivered++;
                    } catch (Exception e) {
                        log.error("Failed to broadcast campaign message to {}: {}", c.getPhoneNumber(), e.getMessage());
                    }
                }
                campaign.setDeliveredCount(delivered);
                campaign.setReadCount((int) (delivered * 0.8)); // simulated delivery stats
                campaign.setRepliedCount((int) (delivered * 0.15)); // simulated metrics
                campaign.setStatus("COMPLETED");
                campaignRepository.save(campaign);
                log.info("Campaign [{}] broadcast completed successfully to {} contacts", campaign.getName(), delivered);
            });

            return ResponseEntity.ok(ApiResponse.ok(campaign));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCampaign(@PathVariable Long id) {
        if (campaignRepository.existsById(id)) {
            campaignRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.ok(null));
        }
        return ResponseEntity.notFound().build();
    }
}
