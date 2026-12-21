package com.kptl.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kptl.entity.ChatMessage;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    List<ChatMessage> findByChatSessionSessionIdAndDeletedDateIsNullOrderBySequenceNoAsc(UUID sessionId);

    Optional<ChatMessage> findFirstByChatSessionSessionIdAndSequenceNoGreaterThanAndDeletedDateIsNullOrderBySequenceNoAsc(
            UUID sessionId, Integer sequenceNo);

    long countByChatSessionSessionId(UUID sessionId);
}
