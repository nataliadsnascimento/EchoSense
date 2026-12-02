package com.echosense.controller;

import com.echosense.model.Ambiente;
import com.echosense.service.AmbienteService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ambientes")
public class AmbienteController {

    private final AmbienteService ambienteService;

    public AmbienteController(
            AmbienteService ambienteService) {

        this.ambienteService = ambienteService;
    }

    // Dados retornados para o frontend

    public record AmbienteResponse(
            Long id,
            String nomeAmbiente,
            String tipoAmbiente
    ) {}

    private AmbienteResponse converterParaDTO(
            Ambiente ambiente) {

        return new AmbienteResponse(
                ambiente.getId(),
                ambiente.getNomeAmbiente(),
                ambiente.getTipoAmbiente().toString()
        );
    }

    // Listar ambientes

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<List<AmbienteResponse>> listarPorUsuario(
            @PathVariable Long usuarioId) {

        List<AmbienteResponse> ambientes = ambienteService
                .listarPorUsuario(usuarioId)
                .stream()
                .map(this::converterParaDTO)
                .toList();

        return ResponseEntity.ok(ambientes);
    }

    // Criar ambiente

    @PostMapping
    public ResponseEntity<AmbienteResponse> criarAmbiente(
            @RequestBody Ambiente ambiente) {

        Ambiente salvo =
                ambienteService.criarAmbiente(ambiente);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(converterParaDTO(salvo));
    }

    // Atualizar ambiente

    @PutMapping("/{id}")
    public ResponseEntity<AmbienteResponse> atualizarAmbiente(
            @PathVariable Long id,
            @RequestBody Ambiente ambienteAtualizado) {

        Ambiente ambiente =
                ambienteService.atualizarAmbiente(
                        id,
                        ambienteAtualizado
                );

        return ResponseEntity.ok(
                converterParaDTO(ambiente)
        );
    }

    // Excluir ambiente

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarAmbiente(
            @PathVariable Long id) {

        ambienteService.deletarAmbiente(id);

        return ResponseEntity.noContent().build();
    }
}