package com.echosense.controller;

import com.echosense.model.Usuario;
import com.echosense.service.SonsAmbienteService;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ambientes/{id}/sons")
public class SonsAmbienteController {

  private final SonsAmbienteService service;

  public SonsAmbienteController(SonsAmbienteService service) {
    this.service = service;
  }

  public record PreferenciasSons(
      List<Integer> indices
  ) {}

  @GetMapping
  public PreferenciasSons consultar(
      @PathVariable Long id,
      @AuthenticationPrincipal Usuario usuario) {

    return new PreferenciasSons(service.consultar(id, usuario));
  }

  @PatchMapping
  public PreferenciasSons atualizar(
      @PathVariable Long id,
      @AuthenticationPrincipal Usuario usuario,
      @RequestBody PreferenciasSons dados) {

    return new PreferenciasSons(
        service.atualizar(id, usuario, dados.indices())
    );
  }
}
