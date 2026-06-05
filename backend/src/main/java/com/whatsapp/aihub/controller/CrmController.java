package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.Contact;
import com.whatsapp.aihub.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/crm")
@RequiredArgsConstructor
public class CrmController {

    private final ContactRepository contactRepository;

    @GetMapping("/contacts")
    public ResponseEntity<ApiResponse<List<Contact>>> getAllContacts() {
        return ResponseEntity.ok(ApiResponse.ok(contactRepository.findAll()));
    }

    @GetMapping("/contacts/{id}")
    public ResponseEntity<ApiResponse<Contact>> getContact(@PathVariable Long id) {
        return contactRepository.findById(id)
                .map(c -> ResponseEntity.ok(ApiResponse.ok(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/contacts/{id}")
    public ResponseEntity<ApiResponse<Contact>> updateContact(@PathVariable Long id, @RequestBody Contact update) {
        return contactRepository.findById(id).map(contact -> {
            contact.setName(update.getName());
            contact.setTags(update.getTags());
            contact.setNotes(update.getNotes());
            contact.setLeadStage(update.getLeadStage());
            contact.setLeadScore(update.getLeadScore());
            contact.setAssignedAgent(update.getAssignedAgent());
            contactRepository.save(contact);
            return ResponseEntity.ok(ApiResponse.ok(contact));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/contacts/{id}/stage")
    public ResponseEntity<ApiResponse<Contact>> updateLeadStage(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String stage = body.get("leadStage");
        return contactRepository.findById(id).map(contact -> {
            contact.setLeadStage(stage);
            contactRepository.save(contact);
            return ResponseEntity.ok(ApiResponse.ok(contact));
        }).orElse(ResponseEntity.notFound().build());
    }
}
