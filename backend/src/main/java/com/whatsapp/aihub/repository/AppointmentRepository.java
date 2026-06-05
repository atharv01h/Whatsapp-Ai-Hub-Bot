package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByContactId(Long contactId);
    List<Appointment> findBySlotStartBetween(LocalDateTime start, LocalDateTime end);
    List<Appointment> findAllByOrderBySlotStartAsc();
}
