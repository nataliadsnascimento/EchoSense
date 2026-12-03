package com.echosense.dto;

import jakarta.validation.constraints.NotBlank;

public record AmbienteRequestDto(
        @NotBlank(message = "O nome do ambiente é obrigatório")
        String nomeAmbiente,

        @NotBlank(message = "O tipo do ambiente é obrigatório")
        String tipoAmbiente,

        Long idUsuario,

        Long idConfiguracao
) {}