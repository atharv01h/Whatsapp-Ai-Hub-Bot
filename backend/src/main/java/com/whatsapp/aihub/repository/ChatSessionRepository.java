package com.whatsapp.aihub.repository;

import com.whatsapp.aihub.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {
    Optional<ChatSession> findBySessionId(String sessionId);
    Optional<ChatSession> findByPhoneNumber(String phoneNumber);
    boolean existsBySessionId(String sessionId);

    @Query("SELECT c FROM ChatSession c ORDER BY c.lastMessageAt DESC")
    List<ChatSession> findAllOrderByLastMessageAtDesc();

    @Query("SELECT c FROM ChatSession c WHERE c.lastMessageAt IS NOT NULL ORDER BY c.lastMessageAt DESC")
    List<ChatSession> findTopActiveChats();
}
