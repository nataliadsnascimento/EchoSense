package com.echosense.controller;

import com.echosense.model.Usuario;
import com.echosense.service.ConfiguracaoDeteccaoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/configuracoes/deteccao")
public class ConfiguracaoDeteccaoController {

    private final ConfiguracaoDeteccaoService service;

    public ConfiguracaoDeteccaoController(
            ConfiguracaoDeteccaoService service) {

        this.service = service;
    }

    public record ConfiguracaoResponse(
            Integer confiancaMinima
    ) {}

    public record ConfiguracaoRequest(
            Integer confiancaMinima
    ) {}

    private void validarUsuario(Usuario usuario) {

        if (usuario == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Usuário não autenticado"
            );
        }
    }

    @GetMapping
    public ResponseEntity<ConfiguracaoResponse> consultar(
            @AuthenticationPrincipal Usuario usuario) {

        validarUsuario(usuario);

        return ResponseEntity.ok(
                new ConfiguracaoResponse(
                        service.consultarConfianca(
                                usuario.getId()
                        )
                )
        );
    }

    @PatchMapping
    public ResponseEntity<ConfiguracaoResponse> atualizar(
            @AuthenticationPrincipal Usuario usuario,
            @RequestBody ConfiguracaoRequest dados) {

        validarUsuario(usuario);

        int confianca = service.atualizarConfianca(
                usuario.getId(),
                dados.confiancaMinima()
        );

        return ResponseEntity.ok(
                new ConfiguracaoResponse(confianca)
        );
    }
}