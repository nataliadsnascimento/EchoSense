package com.echosense.dto;

import com.echosense.model.Ambiente;

public record AmbienteResponseDto(
        Long id,
        String nomeAmbiente,
        String tipoAmbiente,
        Long idUsuario,
        Long idConfiguracao,
        boolean padrao
) {
    public AmbienteResponseDto(Ambiente ambiente) {
        this(
                ambiente.getId(),
                ambiente.getNomeAmbiente(),
                ambiente.getTipoAmbiente(),
                ambiente.getUsuario() != null ? ambiente.getUsuario().getId() : null,
                ambiente.getConfiguracao() != null ? ambiente.getConfiguracao().getId() : null,
                ambiente.isPadrao()
        );
    }
}