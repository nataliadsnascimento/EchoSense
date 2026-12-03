package com.echosense.service;

import com.echosense.model.Usuario;
import com.echosense.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Service
public class GoogleAuthService {

    @Value("${google.client.id}")
    private String googleClientId;

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public GoogleAuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            ObjectMapper objectMapper) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    public Usuario autenticarOuRegistrar(String idToken) {
        try {
            String encodedToken = URLEncoder.encode(idToken, StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodedToken))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                throw new IllegalArgumentException("Token do Google inválido ou expirado.");
            }

            JsonNode payload = objectMapper.readTree(response.body());
            String aud = payload.path("aud").asText();
            String email = payload.path("email").asText();
            boolean emailVerified = "true".equalsIgnoreCase(payload.path("email_verified").asText());

            if (!googleClientId.equals(aud) || email.isBlank() || !emailVerified) {
                throw new IllegalArgumentException("Falha na verificação da conta Google.");
            }

            Usuario existente = (Usuario) usuarioRepository.findByEmail(email);
            if (existente != null) {
                return existente;
            }

            String nome = payload.path("given_name").asText("Usuário");
            String sobrenome = payload.path("family_name").asText("Google");
            if (sobrenome.isBlank()) {
                sobrenome = "Google";
            }

            String senhaAleatoria = passwordEncoder.encode(UUID.randomUUID().toString());
            Usuario novoUsuario = new Usuario(nome, sobrenome, email, senhaAleatoria);

            return usuarioRepository.save(novoUsuario);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao validar token do Google.", e);
        }
    }
}