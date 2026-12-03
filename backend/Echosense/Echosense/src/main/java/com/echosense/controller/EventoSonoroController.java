package com.echosense.controller;

import com.echosense.dto.EventoSonoroRequestdto;
import com.echosense.model.EventoSonoro;
import com.echosense.service.EventoSonoroService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/eventos")
public class EventoSonoroController {

    private final EventoSonoroService eventoSonoroService;

    public EventoSonoroController(
            EventoSonoroService eventoSonoroService) {

        this.eventoSonoroService = eventoSonoroService;
    }

    // DTO do tipo de som

    public record TipoSomResponse(
            String nomeSom
    ) {}

    // DTO do ambiente

    public record AmbienteResponse(
            Long id,
            String nomeAmbiente,
            String tipoAmbiente
    ) {}

    // DTO do evento sonoro

    public record EventoResponse(
            Long id,
            Double confianca,
            LocalDateTime dataHora,
            String status,
            String feedback,
            TipoSomResponse tipoSom,
            AmbienteResponse ambiente
    ) {}

    private EventoResponse converterParaDTO(
            EventoSonoro evento) {

        return new EventoResponse(
                evento.getId(),
                evento.getConfianca(),
                evento.getDataHora(),
                evento.getStatus().name(),
                evento.getFeedback().name(),

                new TipoSomResponse(
                        evento.getTipoSom().getNomeSom()
                ),

                new AmbienteResponse(
                        evento.getAmbiente().getId(),
                        evento.getAmbiente().getNomeAmbiente(),
                        evento.getAmbiente().getTipoAmbiente()
                )
        );
    }

    // Registrar evento

    @PostMapping
    public ResponseEntity<EventoResponse> registrarEvento(
            @Valid @RequestBody EventoSonoroRequestdto dto) {

        EventoSonoro evento =
                eventoSonoroService.registrarEvento(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(converterParaDTO(evento));
    }

    // Consultar histórico

    @GetMapping
    public ResponseEntity<List<EventoResponse>> listarHistorico() {

        List<EventoResponse> eventos = eventoSonoroService
                .listarHistorico()
                .stream()
                .map(this::converterParaDTO)
                .toList();

        return ResponseEntity.ok(eventos);
    }

    // Consultar evento específico

    @GetMapping("/{id}")
    public ResponseEntity<EventoResponse> buscarPorId(
            @PathVariable Long id) {

        EventoSonoro evento =
                eventoSonoroService.buscarPorId(id);

        return ResponseEntity.ok(
                converterParaDTO(evento)
        );
    }

    // Excluir evento

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        eventoSonoroService.excluir(id);

        return ResponseEntity.noContent().build();
    }

    // Atualizar feedback

    @PatchMapping("/{id}/feedback")
    public ResponseEntity<String> atualizarFeedback(
            @PathVariable Long id,
            @RequestParam("feedback") String feedback) {

        eventoSonoroService.atualizarFeedback(
                id,
                feedback
        );

        return ResponseEntity.ok(
                "Feedback atualizado com sucesso"
        );
    }
}