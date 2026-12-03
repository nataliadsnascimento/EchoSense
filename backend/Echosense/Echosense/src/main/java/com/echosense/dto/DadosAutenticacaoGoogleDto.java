package com.echosense.dto;

import jakarta.validation.constraints.NotBlank;

public record DadosAutenticacaoGoogleDto(
        @NotBlank(message = "Token do Google é obrigatório")
        String credential
) {}