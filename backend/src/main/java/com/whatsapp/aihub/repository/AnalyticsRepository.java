package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.Analytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AnalyticsRepository extends JpaRepository<Analytics, Long> {
    Optional<Analytics> findByDate(LocalDate date);
    List<Analytics> findByDateBetweenOrderByDateAsc(LocalDate start, LocalDate end);

    @Query("SELECT SUM(a.messagesReceived) FROM Analytics a WHERE a.date >= :since")
    Long sumMessagesReceivedSince(@Param("since") LocalDate since);

    @Query("SELECT SUM(a.messagesSent) FROM Analytics a WHERE a.date >= :since")
    Long sumMessagesSentSince(@Param("since") LocalDate since);

    @Query("SELECT SUM(a.aiResponses) FROM Analytics a WHERE a.date >= :since")
    Long sumAiResponsesSince(@Param("since") LocalDate since);

    @Query("SELECT SUM(a.tokensUsed) FROM Analytics a WHERE a.date >= :since")
    Long sumTokensUsedSince(@Param("since") LocalDate since);
}
