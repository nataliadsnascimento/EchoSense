package com.echosense.controller;

import com.echosense.model.Ambiente;
import com.echosense.model.Usuario;
import com.echosense.repository.AmbienteRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ambientes/{id}/sons")
public class SonsAmbienteController {

    private final AmbienteRepository repository;

    public SonsAmbienteController(
            AmbienteRepository repository) {
        this.repository = repository;
    }

    public record PreferenciasSons(
            List<Integer> indices
    ) {}

    private Ambiente buscarAmbiente(
            Long id,
            Usuario usuario) {

        if (usuario == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED
            );
        }

        Ambiente ambiente = repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Ambiente não encontrado"
                        )
                );

        if (!Objects.equals(
                ambiente.getUsuario().getId(),
                usuario.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN
            );
        }

        return ambiente;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public PreferenciasSons consultar(
            @PathVariable Long id,
            @AuthenticationPrincipal Usuario usuario) {

        Ambiente ambiente = buscarAmbiente(id, usuario);

        String sons = ambiente.getSonsMonitorados();

        if (sons == null) {
            return new PreferenciasSons(null);
        }

        if (sons.isBlank()) {
            return new PreferenciasSons(List.of());
        }

        return new PreferenciasSons(
                Arrays.stream(sons.split(","))
                        .map(Integer::valueOf)
                        .toList()
        );
    }

    @PatchMapping
    @Transactional
    public PreferenciasSons atualizar(
            @PathVariable Long id,
            @AuthenticationPrincipal Usuario usuario,
            @RequestBody PreferenciasSons dados) {

        Ambiente ambiente = buscarAmbiente(id, usuario);

        if (dados.indices() == null ||
                dados.indices().stream().anyMatch(
                        indice -> indice == null ||
                                indice < 0 ||
                                indice > 520)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Classes de sons inválidas"
            );
        }

        List<Integer> indices = dados.indices()
                .stream()
                .distinct()
                .sorted()
                .toList();

        ambiente.setSonsMonitorados(
                indices.stream()
                        .map(String::valueOf)
                        .collect(Collectors.joining(","))
        );

        repository.save(ambiente);

        return new PreferenciasSons(indices);
    }
}