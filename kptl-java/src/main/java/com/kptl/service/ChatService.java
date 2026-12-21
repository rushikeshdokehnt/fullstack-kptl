package com.kptl.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

public interface ChatService {

    SseEmitter streamChat(Map<String, Object> request);

    List<Map<String, Object>> getSessions();

    List<Map<String, Object>> getSessionMessages(UUID sessionId);

    Map<String, Object> renameSession(UUID sessionId, String title);

    Map<String, Object> togglePinSession(UUID sessionId);

    void deleteSession(UUID sessionId);
}
