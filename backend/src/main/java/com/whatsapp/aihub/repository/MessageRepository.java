package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findBySessionIdOrderByCreatedAtAsc(String sessionId);
    List<Message> findBySessionIdOrderByCreatedAtDesc(String sessionId);

    @Query("SELECT m FROM Message m WHERE m.sessionId = :sessionId ORDER BY m.createdAt DESC")
    List<Message> findLastNMessages(@Param("sessionId") String sessionId, org.springframework.data.domain.Pageable pageable);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.createdAt >= :since")
    long countSince(@Param("since") LocalDateTime since);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.isAiResponse = true AND m.createdAt >= :since")
    long countAiResponsesSince(@Param("since") LocalDateTime since);

    @Query("SELECT SUM(m.tokensUsed) FROM Message m WHERE m.createdAt >= :since AND m.tokensUsed IS NOT NULL")
    Long sumTokensUsedSince(@Param("since") LocalDateTime since);

    @Query("SELECT AVG(m.responseTimeMs) FROM Message m WHERE m.isAiResponse = true AND m.responseTimeMs IS NOT NULL AND m.createdAt >= :since")
    Double avgResponseTimeSince(@Param("since") LocalDateTime since);

    @Query("SELECT m.sessionId, COUNT(m) as cnt FROM Message m GROUP BY m.sessionId ORDER BY cnt DESC")
    List<Object[]> findMostActiveChats();
}
