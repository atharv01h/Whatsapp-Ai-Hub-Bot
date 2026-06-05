package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.dto.IncomingMessageDto;
import com.whatsapp.aihub.dto.WhatsAppStatusDto;
import com.whatsapp.aihub.service.MessageService;
import com.whatsapp.aihub.service.WhatsAppStateService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/whatsapp")
@RequiredArgsConstructor
@Slf4j
public class WhatsAppController {

    private final WhatsAppStateService stateService;
    private final MessageService messageService;

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<WhatsAppStatusDto>> getStatus() {
        return ResponseEntity.ok(ApiResponse.ok(stateService.getStatus()));
    }

    @GetMapping("/qr")
    public ResponseEntity<ApiResponse<Map<String, String>>> getQrCode() {
        String qr = stateService.getCurrentQrCode();
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "qrCode", qr != null ? qr : "",
                "status", stateService.getConnectionStatus().name()
        )));
    }

    @PostMapping("/event")
    public ResponseEntity<ApiResponse<Void>> handleEvent(@RequestBody Map<String, Object> event) {
        String type = (String) event.get("type");
        log.debug("WhatsApp event: {}", type);
        switch (type) {
            case "qr" -> stateService.setQrCode((String) event.get("qr"));
            case "connected" -> stateService.setConnected(
                    (String) event.get("phoneNumber"),
                    (String) event.get("profileName"),
                    (String) event.get("profilePicture")
            );
            case "disconnected" -> stateService.setDisconnected();
            case "connecting" -> stateService.setConnecting();
        }
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PostMapping("/message")
    public ResponseEntity<ApiResponse<Void>> handleMessage(@RequestBody IncomingMessageDto message) {
        messageService.handleIncomingMessage(message);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @PostMapping("/reconnect")
    public ResponseEntity<ApiResponse<String>> reconnect() {
        try {
            stateService.setConnecting();
            return ResponseEntity.ok(ApiResponse.ok("Reconnect signal sent to WhatsApp service"));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/disconnect")
    public ResponseEntity<ApiResponse<Void>> disconnect() {
        stateService.setDisconnected();
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
