package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.Appointment;
import com.whatsapp.aihub.entity.Contact;
import com.whatsapp.aihub.repository.AppointmentRepository;
import com.whatsapp.aihub.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final ContactRepository contactRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Appointment>>> getAllAppointments() {
        return ResponseEntity.ok(ApiResponse.ok(appointmentRepository.findAllByOrderBySlotStartAsc()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Appointment>> createAppointment(@RequestBody Appointment appointment) {
        if (appointment.getContact() != null && appointment.getContact().getId() != null) {
            Contact contact = contactRepository.findById(appointment.getContact().getId()).orElse(null);
            appointment.setContact(contact);
        }
        if (appointment.getStatus() == null) appointment.setStatus("BOOKED");
        Appointment saved = appointmentRepository.save(appointment);
        return ResponseEntity.ok(ApiResponse.ok(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Appointment>> updateAppointment(@PathVariable Long id, @RequestBody Appointment update) {
        return appointmentRepository.findById(id).map(appointment -> {
            appointment.setSlotStart(update.getSlotStart());
            appointment.setSlotEnd(update.getSlotEnd());
            appointment.setStatus(update.getStatus());
            appointment.setNotes(update.getNotes());
            appointmentRepository.save(appointment);
            return ResponseEntity.ok(ApiResponse.ok(appointment));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(@PathVariable Long id) {
        return appointmentRepository.findById(id).map(appointment -> {
            appointment.setStatus("CANCELLED");
            appointmentRepository.save(appointment);
            return ResponseEntity.ok(ApiResponse.ok((Void) null));
        }).orElse(ResponseEntity.notFound().build());
    }
}
