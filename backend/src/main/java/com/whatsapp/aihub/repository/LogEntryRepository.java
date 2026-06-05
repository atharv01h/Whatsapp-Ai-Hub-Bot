package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.LogEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LogEntryRepository extends JpaRepository<LogEntry, Long> {
    Page<LogEntry> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<LogEntry> findByLevelOrderByCreatedAtDesc(LogEntry.LogLevel level, Pageable pageable);
    Page<LogEntry> findByCategoryOrderByCreatedAtDesc(LogEntry.LogCategory category, Pageable pageable);
    List<LogEntry> findByCreatedAtAfterOrderByCreatedAtDesc(LocalDateTime since);
    long countByCreatedAtAfter(LocalDateTime since);
}
