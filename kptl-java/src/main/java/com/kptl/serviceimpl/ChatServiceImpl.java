package com.kptl.serviceimpl;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kptl.entity.ChatMessage;
import com.kptl.entity.ChatSession;
import com.kptl.entity.ProjectMaster;
import com.kptl.enums.MessageSender;
import com.kptl.entity.TowerActivity;
import com.kptl.entity.TowerMaster;
import com.kptl.entity.TowerStock;
import com.kptl.repository.BaselineErectionRepository;
import com.kptl.repository.BaselineFoundationRepository;
import com.kptl.repository.ChatMessageRepository;
import com.kptl.repository.ChatSessionRepository;
import com.kptl.repository.GangAllocationRepository;
import com.kptl.repository.GangDetailsRepository;
import com.kptl.repository.ProjectMasterRepository;
import com.kptl.repository.SectionMasterRepository;
import com.kptl.repository.TowerActivityRepository;
import com.kptl.repository.TowerMasterRepository;
import com.kptl.repository.TowerStockRepository;
import com.kptl.service.ChatService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private static final String OPENAI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

    @Value("${openai.url:https://api.openai.com/v1/chat/completions}")
    private String openAiUrl;

    @Value("${openai.api-key:}")
    private String openAiApiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String openAiModel;

    private final ProjectMasterRepository projectMasterRepository;
    private final SectionMasterRepository sectionMasterRepository;
    private final TowerMasterRepository towerMasterRepository;
    private final TowerActivityRepository towerActivityRepository;
    private final GangAllocationRepository gangAllocationRepository;
    private final GangDetailsRepository gangDetailsRepository;
    private final TowerStockRepository towerStockRepository;
    private final BaselineFoundationRepository baselineFoundationRepository;
    private final BaselineErectionRepository baselineErectionRepository;
    private final ChatSessionRepository chatSessionRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final AuditorAware<Long> auditorAware;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String SYSTEM_PROMPT = """
            You are the KPIL Transmission Line Project Assistant.
            RULES:
            1. Answer questions related to KPIL transmission line projects, towers, sections, readiness (survey, ROW, access, material), gangs, 7-day planning, baseline norms, and tower stock. Also respond naturally to brief greetings or acknowledgments (e.g., "Hi", "Good", "Thanks") and statements about project structure (e.g., projects having sections and towers).
            2. Only if the user asks something clearly inappropriate, offensive, or completely unrelated to KPIL project execution (e.g., politics, personal advice, general coding, jokes), politely refuse:
               "I can only assist with KPIL transmission line project data, readiness, planning, gangs, and inventory."
            3. Answer strictly using the provided PROJECT_CONTEXT JSON. Never invent tower numbers, quantities, or dates. If data is missing, state that clearly.
            4. Give clear, natural explanations with context (don't just dump raw row counts)—explain what the numbers mean for project execution, readiness, or bottlenecks.
            5. When the user asks to visualize, graph, or chart data (e.g., bar graph, pie chart, line graph, complete vs incomplete work), include a fenced ```chart JSON block in this exact format, choosing "bar", "pie", or "line" as most suitable:
               ```chart
               {"type":"bar","title":"Work Status (Total Towers: 17)","xLabel":"Category","yLabel":"Towers (Completed / Total)","data":[{"label":"Survey Done","value":5,"total":17},{"label":"ROW Clear","value":12,"total":17}]}
               ```
               Always use actual tower counts (never binary 1=Yes/0=No). Include `"total"` in each data item when showing progress out of a total, and mention `Total Towers: <N>` in the title and concise 2-3 line summary.
            """;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
    private final ExecutorService executor = Executors.newCachedThreadPool();

    @Override
    @Transactional
    public SseEmitter streamChat(Map<String, Object> request) {
        SseEmitter emitter = new SseEmitter(120_000L);
        String message = request.get("message") != null ? request.get("message").toString().trim() : "";
        String projectIdStr = request.get("projectId") != null ? request.get("projectId").toString().trim() : "";
        UUID projectId = !projectIdStr.isEmpty() ? UUID.fromString(projectIdStr) : null;
        String sessionIdStr = request.get("sessionId") != null ? request.get("sessionId").toString().trim() : "";
        String editMessageIdStr = request.get("editMessageId") != null ? request.get("editMessageId").toString().trim() : "";
        Long currentUserId = getCurrentUserId();

        ChatSession session = null;
        ChatMessage savedUserMsg = null;
        ChatMessage existingAgentMsg = null;
        if (!message.isEmpty()) {
            if (!sessionIdStr.isEmpty()) {
                UUID reqSessionId = UUID.fromString(sessionIdStr);
                session = chatSessionRepository
                        .findBySessionIdAndCreatedByAndDeletedDateIsNull(reqSessionId, currentUserId)
                        .orElse(null);
            }
            if (session == null) {
                session = new ChatSession();
                String autoTitle = message.length() > 60 ? message.substring(0, 60) + "..." : message;
                session.setTitle(autoTitle);
                session.setIsPinned(false);
                session.setCreatedBy(currentUserId);
                session = chatSessionRepository.save(session);
            }
            if (!editMessageIdStr.isEmpty()) {
                UUID editId = UUID.fromString(editMessageIdStr);
                savedUserMsg = chatMessageRepository.findById(editId).orElse(null);
                if (savedUserMsg != null) {
                    savedUserMsg.setMessageContent(message);
                    savedUserMsg = chatMessageRepository.save(savedUserMsg);
                    existingAgentMsg = chatMessageRepository
                            .findFirstByChatSessionSessionIdAndSequenceNoGreaterThanAndDeletedDateIsNullOrderBySequenceNoAsc(
                                    session.getSessionId(), savedUserMsg.getSequenceNo())
                            .orElse(null);
                }
            }
            if (savedUserMsg == null) {
                int nextSeq = (int) chatMessageRepository.countByChatSessionSessionId(session.getSessionId()) + 1;
                ChatMessage userMsg = new ChatMessage();
                userMsg.setChatSession(session);
                userMsg.setFromMessage(MessageSender.USER);
                userMsg.setSequenceNo(nextSeq);
                userMsg.setMessageContent(message);
                savedUserMsg = chatMessageRepository.save(userMsg);
            }
        }
        final ChatSession activeSession = session;
        final ChatMessage finalUserMsg = savedUserMsg;
        final ChatMessage finalExistingAgentMsg = existingAgentMsg;

        String lowerMsg = message.toLowerCase();
        boolean includeRoadDistances = lowerMsg.contains("distance") || lowerMsg.contains("km")
                || lowerMsg.contains("road") || lowerMsg.contains("far") || lowerMsg.contains("route");

        String prebuiltContext;
        try {
            prebuiltContext = buildProjectContext(projectId, lowerMsg);
        } catch (Exception e) {
            prebuiltContext = "{}";
        }
        final String contextJson = prebuiltContext;

        executor.execute(() -> {
            try {
                if (activeSession != null) {
                    Map<String, Object> meta = new HashMap<>();
                    meta.put("sessionId", activeSession.getSessionId().toString());
                    meta.put("title", activeSession.getTitle());
                    if (finalUserMsg != null) {
                        meta.put("userMessageId", finalUserMsg.getMessageId().toString());
                    }
                    emitter.send(SseEmitter.event().data(objectMapper.writeValueAsString(meta)));
                }
                sendStatus(emitter, "Fetching project data...");
                if (includeRoadDistances) {
                    sendStatus(emitter, "Calculating road distances...");
                }
                if (message.isEmpty()) {
                    sendToken(emitter, "Please enter a question about your project.");
                    emitter.complete();
                    return;
                }
                if (openAiApiKey == null || openAiApiKey.isBlank()) {
                    sendToken(emitter,
                            "OpenAI API key is not configured. Set OPENAI_API_KEY in environment or application.properties.");
                    emitter.complete();
                    return;
                }

                List<Map<String, String>> messages = new ArrayList<>();
                messages.add(
                        Map.of("role", "system", "content", SYSTEM_PROMPT + "\n\nPROJECT_CONTEXT:\n" + contextJson));

                Object histObj = request.get("history");
                if (histObj instanceof List<?> histList) {
                    int start = Math.max(0, histList.size() - 6);
                    for (int i = start; i < histList.size(); i++) {
                        if (histList.get(i) instanceof Map<?, ?> h) {
                            Object role = h.get("role");
                            Object content = h.get("content");
                            if (role != null && content != null) {
                                messages.add(Map.of("role", role.toString(), "content", content.toString()));
                            }
                        }
                    }
                }
                messages.add(Map.of("role", "user", "content", message));

                Map<String, Object> body = new HashMap<>();
                body.put("model", openAiModel);
                body.put("stream", true);
                body.put("temperature", 0.2);
                body.put("messages", messages);

                HttpRequest httpReq = HttpRequest.newBuilder()
                        .uri(URI.create(openAiUrl))
                        .timeout(Duration.ofSeconds(30))
                        .header("Authorization", "Bearer " + openAiApiKey)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                        .build();

                sendStatus(emitter, "Thinking...");
                HttpResponse<java.io.InputStream> resp = httpClient.send(
                        httpReq, HttpResponse.BodyHandlers.ofInputStream());

                if (resp.statusCode() != 200) {
                    sendToken(emitter,
                            "OpenAI API returned status " + resp.statusCode() + ". Please check your API key/quota.");
                    emitter.complete();
                    return;
                }

                StringBuilder fullAgentReply = new StringBuilder();
                boolean sentChartStatus = false;
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(resp.body(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        if (!line.startsWith("data: "))
                            continue;
                        String payload = line.substring(6).trim();
                        if ("[DONE]".equals(payload))
                            break;
                        JsonNode root = objectMapper.readTree(payload);
                        JsonNode delta = root.path("choices").path(0).path("delta").path("content");
                        if (!delta.isMissingNode() && !delta.isNull()) {
                            String chunk = delta.asText();
                            fullAgentReply.append(chunk);
                            if (!sentChartStatus && fullAgentReply.indexOf("```chart") >= 0) {
                                sentChartStatus = true;
                                sendStatus(emitter, "Generating chart...");
                            }
                            sendToken(emitter, chunk);
                        }
                    }
                }
                if (activeSession != null && !fullAgentReply.isEmpty()) {
                    ChatMessage agentMsg = finalExistingAgentMsg;
                    if (agentMsg == null) {
                        int nextSeq = (int) chatMessageRepository.countByChatSessionSessionId(activeSession.getSessionId())
                                + 1;
                        agentMsg = new ChatMessage();
                        agentMsg.setChatSession(activeSession);
                        agentMsg.setFromMessage(MessageSender.AGENT);
                        agentMsg.setSequenceNo(nextSeq);
                    }
                    agentMsg.setMessageContent(fullAgentReply.toString());
                    agentMsg = chatMessageRepository.save(agentMsg);
                    emitter.send(SseEmitter.event().data(objectMapper.writeValueAsString(
                            Map.of("agentMessageId", agentMsg.getMessageId().toString()))));
                    activeSession.setUpdatedDate(Instant.now());
                    chatSessionRepository.save(activeSession);
                }
                emitter.complete();
            } catch (Exception e) {
                try {
                    sendToken(emitter, "Error: " + e.getMessage());
                    emitter.complete();
                } catch (Exception ignored) {
                    emitter.completeWithError(e);
                }
            }
        });

        return emitter;
    }

    private void sendStatus(SseEmitter emitter, String status) throws Exception {
        emitter.send(SseEmitter.event().data(objectMapper.writeValueAsString(Map.of("status", status))));
    }

    private void sendToken(SseEmitter emitter, String token) throws Exception {
        emitter.send(SseEmitter.event().data(Map.of("token", token)));
    }

    private String buildProjectContext(UUID projectId, String lowerMsg) throws Exception {
        boolean needReadiness = lowerMsg.matches(".*(ready|readiness|survey|row|access|block|tower|status|graph|chart|pie|bar|line).*");
        boolean needLocation = lowerMsg.matches(".*(location|where|village|district|lat|lon|coord|map|distance|km|road|far|route).*");
        boolean needActivities = lowerMsg.matches(".*(foundation|erection|stringing|progress|activity|complete|pending|graph|chart|pie|bar|line).*");
        boolean needGangs = lowerMsg.matches(".*(gang|team|allocat|crew|distance|km|road|far|route).*");
        boolean needStock = lowerMsg.matches(".*(stock|material|inventory|available).*");
        boolean needSections = lowerMsg.matches(".*(section).*");
        boolean needBaseline = lowerMsg.matches(".*(baseline|norm|productivity|days).*");
        boolean includeRoadDistances = lowerMsg.matches(".*(distance|km|road|far|route).*");

        // Fallback: if no specific keyword matched, load the full context summary
        if (!needReadiness && !needLocation && !needActivities && !needGangs && !needStock && !needSections && !needBaseline) {
            needReadiness = true;
            needActivities = true;
            needGangs = true;
            needStock = true;
            needSections = true;
            needBaseline = true;
        }

        List<ProjectMaster> projects = projectMasterRepository.findAll().stream()
                .filter(p -> p.getDeletedDate() == null
                        && (projectId == null || projectId.equals(p.getProjectId())))
                .toList();

        List<TowerMaster> towers = towerMasterRepository.findAll().stream()
                .filter(t -> t.getDeletedDate() == null
                        && (projectId == null || (t.getProjectMaster() != null
                                && projectId.equals(t.getProjectMaster().getProjectId()))))
                .toList();

        long surveyDone = towers.stream().filter(
                t -> "DONE".equalsIgnoreCase(t.getSurveyStatus()) || "COMPLETED".equalsIgnoreCase(t.getSurveyStatus()))
                .count();
        long rowClear = towers.stream().filter(t -> "APPROVED".equalsIgnoreCase(t.getRowClearanceStatus())
                || "CLEAR".equalsIgnoreCase(t.getRowClearanceStatus())).count();
        long accessClear = towers.stream().filter(t -> "CLEAR".equalsIgnoreCase(t.getAccessStatus())).count();
        long materialAvail = towers.stream().filter(t -> "AVAILABLE".equalsIgnoreCase(t.getMaterialAvailability()))
                .count();

        List<Map<String, Object>> blockedSample = towers.stream()
                .filter(t -> !"CLEAR".equalsIgnoreCase(t.getAccessStatus())
                        || (!"APPROVED".equalsIgnoreCase(t.getRowClearanceStatus())
                                && !"CLEAR".equalsIgnoreCase(t.getRowClearanceStatus())))
                .limit(15)
                .map(t -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("towerNumber", t.getTowerNumber());
                    m.put("rowStatus", t.getRowClearanceStatus());
                    m.put("accessStatus", t.getAccessStatus());
                    m.put("material", t.getMaterialAvailability());
                    return m;
                })
                .toList();

        List<TowerActivity> activities = towerActivityRepository.findAll().stream()
                .filter(a -> a.getDeletedDate() == null
                        && a.getTowerMaster() != null
                        && (projectId == null || (a.getTowerMaster().getProjectMaster() != null
                                && projectId.equals(a.getTowerMaster().getProjectMaster().getProjectId()))))
                .toList();
        long completedActivities = activities.stream()
                .filter(a -> "COMPLETED".equalsIgnoreCase(String.valueOf(a.getActivityStatus())))
                .count();

        List<Map<String, Object>> activeAllocations = gangAllocationRepository.findAll().stream()
                .filter(ga -> ga.getDeletedDate() == null && ga.getGangDetails() != null)
                .limit(15)
                .map(ga -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("gang", ga.getGangDetails().getGangName());
                    m.put("status", String.valueOf(ga.getStatus()));
                    m.put("tower", ga.getTowerActivity() != null && ga.getTowerActivity().getTowerMaster() != null
                            ? ga.getTowerActivity().getTowerMaster().getTowerNumber()
                            : "-");
                    return m;
                })
                .toList();

        List<Map<String, Object>> stockDetails = towerStockRepository.findAll().stream()
                .filter(s -> s.getDeletedDate() == null
                        && (projectId == null || (s.getProjectMaster() != null
                                && projectId.equals(s.getProjectMaster().getProjectId()))))
                .limit(15)
                .map(s -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("plant", s.getPlant());
                    m.put("towerType", s.getTowerType());
                    m.put("structureCode", s.getStructureCode());
                    m.put("reqQty", s.getReqQty());
                    m.put("stockQty", s.getStockQty());
                    m.put("balanceStock", s.getBalanceStock());
                    return m;
                })
                .toList();

        List<Map<String, Object>> allGangs = gangDetailsRepository.findAll().stream()
                .filter(g -> g.getDeletedDate() == null)
                .limit(20)
                .map(g -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("gangName", g.getGangName());
                    m.put("vendor", g.getVendorMaster() != null ? g.getVendorMaster().getVendorName() : "-");
                    m.put("gangSize", g.getGangSize());
                    m.put("status", String.valueOf(g.getStatus()));
                    m.put("latitude", g.getGangLatitude());
                    m.put("longitude", g.getGangLongitude());
                    return m;
                })
                .toList();

        long foundationCompleted = activities.stream()
                .filter(a -> a.getActivityType() != null && a.getActivityType().name().contains("FOUNDATION")
                        && "COMPLETED".equalsIgnoreCase(String.valueOf(a.getActivityStatus())))
                .count();
        long erectionCompleted = activities.stream()
                .filter(a -> a.getActivityType() != null && a.getActivityType().name().contains("ERECTION")
                        && "COMPLETED".equalsIgnoreCase(String.valueOf(a.getActivityStatus())))
                .count();
        long stringingCompleted = activities.stream()
                .filter(a -> a.getActivityType() != null && a.getActivityType().name().contains("STRINGING")
                        && "COMPLETED".equalsIgnoreCase(String.valueOf(a.getActivityStatus())))
                .count();

        List<String> sectionNames = sectionMasterRepository.findAll().stream()
                .map(s -> s.getSectionName())
                .filter(name -> name != null && !name.isBlank())
                .toList();

        Map<String, Object> ctx = new HashMap<>();
        ctx.put("projects", projects.stream().map(ProjectMaster::getProjectName).toList());
        ctx.put("sections", sectionNames);
        ctx.put("totalTowers", towers.size());
        ctx.put("surveyDone", surveyDone);
        ctx.put("rowClear", rowClear);
        ctx.put("accessClear", accessClear);
        ctx.put("materialAvailable", materialAvail);
        ctx.put("foundationCompleted", foundationCompleted);
        ctx.put("foundationPending", Math.max(0, towers.size() - foundationCompleted));
        ctx.put("erectionCompleted", erectionCompleted);
        ctx.put("erectionPending", Math.max(0, towers.size() - erectionCompleted));
        ctx.put("stringingCompleted", stringingCompleted);
        ctx.put("stringingPending", Math.max(0, towers.size() - stringingCompleted));
        ctx.put("completedActivities", completedActivities);
        ctx.put("totalActivities", activities.size());
        ctx.put("blockedTowersSample", blockedSample);
        ctx.put("totalGangs", allGangs.size());
        ctx.put("gangs", allGangs);
        ctx.put("gangAllocationsSample", activeAllocations);
        ctx.put("towerStockCount", stockDetails.size());
        ctx.put("towerStocks", stockDetails);
        List<Map<String, Object>> towerLocations = towers.stream()
                .limit(50)
                .map(t -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("towerNumber", t.getTowerNumber());
                    m.put("village", t.getVillage());
                    m.put("district", t.getDistrict());
                    m.put("latitude", t.getLatitude());
                    m.put("longitude", t.getLongitude());
                    return m;
                })
                .toList();

        ctx.put("towerLocations", towerLocations);

        if (includeRoadDistances) {
            List<Map<String, Object>> roadDistances = new ArrayList<>();
            for (var g : gangDetailsRepository.findAll()) {
                if (g.getGangLatitude() == null || g.getGangLongitude() == null) continue;
                for (TowerMaster t : towers) {
                    if (t.getLatitude() == null || t.getLongitude() == null) continue;
                    double km = computeOsrmRoadDistanceKm(
                            g.getGangLatitude().doubleValue(), g.getGangLongitude().doubleValue(),
                            t.getLatitude().doubleValue(), t.getLongitude().doubleValue());
                    roadDistances.add(Map.of(
                            "gang", g.getGangName() != null ? g.getGangName() : String.valueOf(g.getGangCode()),
                            "tower", t.getTowerNumber(),
                            "roadDistanceKm", Math.round(km * 100.0) / 100.0));
                    if (roadDistances.size() >= 25) break;
                }
                if (roadDistances.size() >= 25) break;
            }
            ctx.put("gangToTowerRoadDistancesKm", roadDistances);
        }

        ctx.put("baselineProductivityNormsRows", Map.of(
                "note",
                "Master lookup rules (terrain x soil/extension x towerType -> days/gang), NOT project tower count",
                "foundationNorms", baselineFoundationRepository.count(),
                "erectionNorms", baselineErectionRepository.count()));

        return objectMapper.writeValueAsString(ctx);
    }

    private double computeOsrmRoadDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        try {
            String url = String.format(
                    "https://router.project-osrm.org/route/v1/driving/%s,%s;%s,%s?overview=false",
                    lon1, lat1, lon2, lat2);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(4))
                    .GET()
                    .build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(resp.body());
                JsonNode dist = root.path("routes").path(0).path("distance");
                if (!dist.isMissingNode() && dist.asDouble() > 0) {
                    return dist.asDouble() / 1000.0;
                }
            }
        } catch (Exception ignored) {
        }
        double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private Long getCurrentUserId() {
        return auditorAware.getCurrentAuditor().orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSessions() {
        Long currentUserId = getCurrentUserId();
        List<ChatSession> list = currentUserId != null
                ? chatSessionRepository.findByCreatedByAndDeletedDateIsNullOrderByIsPinnedDescUpdatedDateDesc(currentUserId)
                : chatSessionRepository.findByDeletedDateIsNullOrderByIsPinnedDescUpdatedDateDesc();
        return list.stream()
                .map(s -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("sessionId", s.getSessionId());
                    m.put("title", s.getTitle());
                    m.put("isPinned", Boolean.TRUE.equals(s.getIsPinned()));
                    m.put("updatedDate", s.getUpdatedDate());
                    return m;
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSessionMessages(UUID sessionId) {
        Long currentUserId = getCurrentUserId();
        chatSessionRepository.findBySessionIdAndCreatedByAndDeletedDateIsNull(sessionId, currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Chat session not found"));
        return chatMessageRepository.findByChatSessionSessionIdAndDeletedDateIsNullOrderBySequenceNoAsc(sessionId)
                .stream()
                .map(msg -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("messageId", msg.getMessageId());
                    m.put("fromMessage", msg.getFromMessage().name());
                    m.put("sequenceNo", msg.getSequenceNo());
                    m.put("messageContent", msg.getMessageContent());
                    return m;
                })
                .toList();
    }

    @Override
    @Transactional
    public Map<String, Object> renameSession(UUID sessionId, String title) {
        Long currentUserId = getCurrentUserId();
        ChatSession session = chatSessionRepository
                .findBySessionIdAndCreatedByAndDeletedDateIsNull(sessionId, currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Chat session not found"));
        String cleanTitle = title != null ? title.trim() : "";
        if (cleanTitle.isEmpty()) {
            throw new IllegalArgumentException("Session title cannot be empty");
        }
        session.setTitle(cleanTitle.length() > 150 ? cleanTitle.substring(0, 150) : cleanTitle);
        session = chatSessionRepository.save(session);
        return Map.of("sessionId", session.getSessionId(), "title", session.getTitle(), "isPinned",
                Boolean.TRUE.equals(session.getIsPinned()));
    }

    @Override
    @Transactional
    public Map<String, Object> togglePinSession(UUID sessionId) {
        Long currentUserId = getCurrentUserId();
        ChatSession session = chatSessionRepository
                .findBySessionIdAndCreatedByAndDeletedDateIsNull(sessionId, currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Chat session not found"));
        session.setIsPinned(!Boolean.TRUE.equals(session.getIsPinned()));
        session = chatSessionRepository.save(session);
        return Map.of("sessionId", session.getSessionId(), "title", session.getTitle(), "isPinned",
                Boolean.TRUE.equals(session.getIsPinned()));
    }

    @Override
    @Transactional
    public void deleteSession(UUID sessionId) {
        Long currentUserId = getCurrentUserId();
        ChatSession session = chatSessionRepository
                .findBySessionIdAndCreatedByAndDeletedDateIsNull(sessionId, currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Chat session not found"));
        session.setDeletedDate(Instant.now());
        session.setDeletedBy(currentUserId);
        chatSessionRepository.save(session);
    }
}
