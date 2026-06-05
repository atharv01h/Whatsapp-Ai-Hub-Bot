package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.Contact;
import com.whatsapp.aihub.entity.SupportTicket;
import com.whatsapp.aihub.repository.ContactRepository;
import com.whatsapp.aihub.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final SupportTicketRepository ticketRepository;
    private final ContactRepository contactRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SupportTicket>>> getAllTickets() {
        return ResponseEntity.ok(ApiResponse.ok(ticketRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SupportTicket>> createTicket(@RequestBody SupportTicket ticket) {
        if (ticket.getContact() != null && ticket.getContact().getId() != null) {
            Contact contact = contactRepository.findById(ticket.getContact().getId()).orElse(null);
            ticket.setContact(contact);
        }
        ticket.setTicketNumber("TCK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        if (ticket.getStatus() == null) ticket.setStatus("OPEN");
        if (ticket.getPriority() == null) ticket.setPriority("MEDIUM");
        SupportTicket saved = ticketRepository.save(ticket);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SupportTicket>> updateTicket(@PathVariable Long id, @RequestBody SupportTicket update) {
        return ticketRepository.findById(id).map(ticket -> {
            ticket.setSubject(update.getSubject());
            ticket.setStatus(update.getStatus());
            ticket.setPriority(update.getPriority());
            ticketRepository.save(ticket);
            return ResponseEntity.ok(ApiResponse.ok(ticket));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTicket(@PathVariable Long id) {
        if (ticketRepository.existsById(id)) {
            ticketRepository.deleteById(id);
            return ResponseEntity.ok(ApiResponse.ok(null));
        }
        return ResponseEntity.notFound().build();
    }
}
