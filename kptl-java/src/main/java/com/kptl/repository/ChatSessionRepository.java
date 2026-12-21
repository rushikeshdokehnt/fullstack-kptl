package com.kptl.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.ChatSession;

public interface ChatSessionRepository extends JpaRepository<ChatSession, UUID> {

    List<ChatSession> findByCreatedByAndDeletedDateIsNullOrderByIsPinnedDescUpdatedDateDesc(Long createdBy);

    List<ChatSession> findByDeletedDateIsNullOrderByIsPinnedDescUpdatedDateDesc();

    Optional<ChatSession> findBySessionIdAndCreatedByAndDeletedDateIsNull(UUID sessionId, Long createdBy);

    Optional<ChatSession> findBySessionIdAndDeletedDateIsNull(UUID sessionId);
}
