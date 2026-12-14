package com.email.email_writer.app;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;
    private final ObjectMapper mapper;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public EmailGeneratorService() {
        this.webClient = WebClient.create();
        this.mapper = new ObjectMapper();
    }

    public String generateEmailReplay(EmailRequest emailRequest) {
        String prompt = buildPrompt(emailRequest);

        // Use fast Flash model instead of slow gemini-4-hydrogen
        Map<String, Object> requestBody = Map.of(
                "model", "gemini-3.5-flash-lite",
                "input", prompt
        );

        try {
            String response = webClient.post()
                    .uri(geminiApiUrl.trim() + geminiApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return extractResponceContent(response);
        } catch (WebClientResponseException e) {
            System.err.println("Gemini API Error Status: " + e.getStatusCode());
            System.err.println("Gemini API Error Body: " + e.getResponseBodyAsString());
            throw e;
        }
    }

    private String extractResponceContent(String response) {
        try {
            JsonNode rootNode = mapper.readTree(response);
            JsonNode steps = rootNode.path("steps");

            for (JsonNode step : steps) {
                if ("model_output".equals(step.path("type").asText())) {
                    return step.path("content")
                            .get(0)
                            .path("text")
                            .asText();
                }
            }
            return "No model output found";
        } catch (Exception e) {
            return "Error processing request: " + e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Write a concise email reply for the following email content. Do not generate a subject line. ");
        if (emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()) {
            prompt.append("Use a ").append(emailRequest.getTone()).append(" tone. ");
        }
        prompt.append("\nOriginal email:\n").append(emailRequest.getEmailContent());
        return prompt.toString();
    }
}