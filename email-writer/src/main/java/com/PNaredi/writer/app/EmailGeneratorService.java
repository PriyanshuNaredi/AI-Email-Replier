package com.PNaredi.writer.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;
    @Value("${gemini.api.key}")
    private String getGeminiApiKey;

    public EmailGeneratorService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String generateEmail(EmailRequest emailRequest){


        // Build the prompt
        String prompt = buildPrompt(emailRequest);

        // Craft the request
        Map<String, Object> requestBody = Map.of(
                "contents", new Object[] {
                        Map.of(
                                "parts", new Object[] {
                                        Map.of(
                                                "text", prompt
                                        )
                                }
                        )
                }
        );
        // DO Request and get RResponse
        String response = webClient.post()
                .uri(geminiApiUrl + getGeminiApiKey)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();


        // Extract & Return Response
        return extractResponseContent(response);

    }

    private String extractResponseContent(String response) {
        try {

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response);
            return rootNode.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0).path("text")
                    .asText();

        }catch (Exception e){
            return "Error " + e.getMessage() ;
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();

        prompt.append("You are an expert communication assistant. ")
                .append("Generate a professional and natural email reply for the following message. ")
                .append("Ensure the tone, clarity, and politeness match the context. ")
                .append("Do NOT include a subject line or email headers like 'Subject:' or 'From:'. ")
                .append("Focus only on writing the reply body. ");

        if (emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()) {
            prompt.append("Use a ").append(emailRequest.getTone()).append(" tone. ");
        }

        prompt.append("\n\nOriginal email content:\n")
                .append(emailRequest.getEmailContent())
                .append("\n\nWrite only the reply body (no subject or extra explanations):");

        return prompt.toString();
    }


}
