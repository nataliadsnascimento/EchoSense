package com.echosense.dto;

import com.echosense.model.EventoSonoro;
import java.time.LocalDateTime;

public record EventoSonoroResponseDto(
        Long id,
        Double confianca,
        LocalDateTime dataHora,
        String status,
        String feedback,
        Long idAmbiente,
        Long idUsuario,
        TipoSomDto tipoSom,
        AmbienteDto ambiente
) {

    public record TipoSomDto(
            String nomeSom
    ) {}

    public record AmbienteDto(
            Long id,
            String nomeAmbiente,
            String tipoAmbiente
    ) {}

    public EventoSonoroResponseDto(EventoSonoro evento) {
        this(
                evento.getId(),
                evento.getConfianca(),
                evento.getDataHora(),
                evento.getStatus() != null
                        ? evento.getStatus().name() : null,
                evento.getFeedback() != null
                        ? evento.getFeedback().name() : null,
                evento.getAmbiente() != null
                        ? evento.getAmbiente().getId() : null,
                evento.getUsuario() != null
                        ? evento.getUsuario().getId() : null,
                evento.getTipoSom() != null
                        ? new TipoSomDto(
                                evento.getTipoSom().getNomeSom()
                        ) : null,
                evento.getAmbiente() != null
                        ? new AmbienteDto(
                                evento.getAmbiente().getId(),
                                evento.getAmbiente().getNomeAmbiente(),
                                String.valueOf(
                                        evento.getAmbiente().getTipoAmbiente()
                                )
                        ) : null
        );
    }
}