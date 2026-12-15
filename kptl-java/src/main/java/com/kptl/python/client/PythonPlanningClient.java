package com.kptl.python.client;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class PythonPlanningClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public PythonPlanningClient(@Value("${python.engine.base-url:http://localhost:8000}") String baseUrl) {
        this.restClient = RestClient.builder()
                .requestFactory(new SimpleClientHttpRequestFactory())
                .baseUrl(baseUrl)
                .build();
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> generateRoughPlan(Map<String, Object> payload) {
        try {
            byte[] jsonBytes = objectMapper.writeValueAsBytes(payload);
            String responseBody = restClient.post()
                    .uri("/api/v1/planning/rough-plan")
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .contentLength(jsonBytes.length)
                    .body(jsonBytes)
                    .retrieve()
                    .body(String.class);
            return objectMapper.readValue(responseBody, Map.class);
        } catch (RestClientResponseException e) {
            throw new IllegalStateException(
                    "Python planning service error (" + e.getStatusCode().value() + "): " + e.getResponseBodyAsString(),
                    e);
        } catch (ResourceAccessException e) {
            throw new IllegalStateException(
                    "Python planning service is unreachable. Please ensure kptl-python is running.",
                    e);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Failed to serialize rough-plan request", e);
        }
    }
}
