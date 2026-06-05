package com.whatsapp.aihub.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class IncomingMessageDto {
    private String type;        // text, image, voice, document
    private String from;        // phone number (e.g. 1234567890@s.whatsapp.net)
    private String sessionId;
    private String messageId;
    private String content;
    private String mediaUrl;
    private String mediaType;
    private String mimeType;
    private String pushName;
    private Boolean isGroup;
    private String groupId;
    private String groupName;
    private Long timestamp;
}
