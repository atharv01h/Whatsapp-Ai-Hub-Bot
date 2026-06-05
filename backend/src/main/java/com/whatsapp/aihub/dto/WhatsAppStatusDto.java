package com.whatsapp.aihub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppStatusDto {
    private String status; // CONNECTED, DISCONNECTED, CONNECTING, QR_READY
    private String qrCode;
    private String phoneNumber;
    private String profileName;
    private String profilePictureUrl;
    private LocalDateTime lastConnectedAt;
    private String batteryLevel;
    private Boolean isOnline;
}
