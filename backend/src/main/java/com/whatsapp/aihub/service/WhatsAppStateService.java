package com.whatsapp.aihub.service;

import com.whatsapp.aihub.dto.WhatsAppStatusDto;
import com.whatsapp.aihub.entity.LogEntry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.concurrent.atomic.AtomicReference;

@Service
@RequiredArgsConstructor
@Slf4j
public class WhatsAppStateService {

    private final SimpMessagingTemplate messagingTemplate;
    private final SettingService settingService;
    private final LogService logService;

    public enum ConnectionStatus {
        DISCONNECTED, CONNECTING, QR_READY, CONNECTED
    }

    private final AtomicReference<ConnectionStatus> status = new AtomicReference<>(ConnectionStatus.DISCONNECTED);
    private volatile String currentQrCode = null;
    private volatile String phoneNumber = null;
    private volatile String profileName = null;
    private volatile String profilePictureUrl = null;
    private volatile LocalDateTime lastConnectedAt = null;

    public void setQrCode(String qr) {
        this.currentQrCode = qr;
        this.status.set(ConnectionStatus.QR_READY);
        settingService.set("whatsapp.connected", "false");
        broadcastStatus();
        logService.info(LogEntry.LogCategory.CONNECTION_EVENT, "QR code generated, waiting for scan");
    }

    public void setConnected(String phone, String name, String pictureUrl) {
        this.phoneNumber = phone;
        this.profileName = name;
        this.profilePictureUrl = pictureUrl;
        this.lastConnectedAt = LocalDateTime.now();
        this.currentQrCode = null;
        this.status.set(ConnectionStatus.CONNECTED);
        settingService.set("whatsapp.connected", "true");
        settingService.set("whatsapp.phone_number", phone != null ? phone : "");
        settingService.set("whatsapp.profile_name", name != null ? name : "");
        broadcastStatus();
        logService.info(LogEntry.LogCategory.CONNECTION_EVENT, "WhatsApp connected: " + phone);
    }

    public void setDisconnected() {
        this.status.set(ConnectionStatus.DISCONNECTED);
        this.currentQrCode = null;
        settingService.set("whatsapp.connected", "false");
        broadcastStatus();
        logService.info(LogEntry.LogCategory.CONNECTION_EVENT, "WhatsApp disconnected");
    }

    public void setConnecting() {
        this.status.set(ConnectionStatus.CONNECTING);
        broadcastStatus();
    }

    public WhatsAppStatusDto getStatus() {
        return WhatsAppStatusDto.builder()
                .status(status.get().name())
                .qrCode(currentQrCode)
                .phoneNumber(phoneNumber)
                .profileName(profileName)
                .profilePictureUrl(profilePictureUrl)
                .lastConnectedAt(lastConnectedAt)
                .isOnline(status.get() == ConnectionStatus.CONNECTED)
                .build();
    }

    public boolean isConnected() {
        return status.get() == ConnectionStatus.CONNECTED;
    }

    public String getPhoneNumber() { return phoneNumber; }
    public String getCurrentQrCode() { return currentQrCode; }
    public ConnectionStatus getConnectionStatus() { return status.get(); }

    private void broadcastStatus() {
        messagingTemplate.convertAndSend("/topic/whatsapp/status", getStatus());
    }
}
