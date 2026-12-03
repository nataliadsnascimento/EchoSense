package com.echosense.service;

import com.echosense.model.Ambiente;
import com.echosense.model.Usuario;
import com.echosense.repository.AmbienteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class SonsAmbienteService {

  private static final int INDICE_MAXIMO = 520;

  private final AmbienteRepository repository;

  public SonsAmbienteService(AmbienteRepository repository) {
    this.repository = repository;
  }

  private Ambiente buscarAmbienteLeitura(Long id, Usuario usuario) {

    if (usuario == null) {
      throw new ResponseStatusException(
              HttpStatus.UNAUTHORIZED,
              "Usuário não autenticado"
      );
    }

    Ambiente ambiente = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Ambiente não encontrado"
            ));

    boolean pertenceAoUsuario = ambiente.getUsuario() != null &&
            Objects.equals(ambiente.getUsuario().getId(), usuario.getId());

    if (!ambiente.isPadrao() && !pertenceAoUsuario) {
      throw new ResponseStatusException(
              HttpStatus.FORBIDDEN,
              "Acesso não autorizado"
      );
    }

    return ambiente;
  }

  private Ambiente buscarAmbienteEditavel(Long id, Usuario usuario) {

    Ambiente ambiente = buscarAmbienteLeitura(id, usuario);

    if (ambiente.isPadrao()) {
      throw new ResponseStatusException(
              HttpStatus.FORBIDDEN,
              "Ambientes padrão não podem ser alterados"
      );
    }

    return ambiente;
  }

  @Transactional(readOnly = true)
  public List<Integer> consultar(Long id, Usuario usuario) {

    Ambiente ambiente = buscarAmbienteLeitura(id, usuario);

    String sons = ambiente.getSonsMonitorados();

    if (sons == null) {
      return null;
    }

    if (sons.isBlank()) {
      return List.of();
    }

    return Arrays.stream(sons.split(","))
            .map(Integer::valueOf)
            .toList();
  }

  @Transactional
  public List<Integer> atualizar(Long id, Usuario usuario, List<Integer> indicesRecebidos) {

    Ambiente ambiente = buscarAmbienteEditavel(id, usuario);

    if (indicesRecebidos == null ||
            indicesRecebidos.stream().anyMatch(
                    indice -> indice == null ||
                            indice < 0 ||
                            indice > INDICE_MAXIMO)) {

      throw new ResponseStatusException(
              HttpStatus.BAD_REQUEST,
              "Classes de sons inválidas"
      );
    }

    List<Integer> indices = indicesRecebidos.stream()
            .distinct()
            .sorted()
            .toList();

    ambiente.setSonsMonitorados(
            indices.stream()
                    .map(String::valueOf)
                    .collect(Collectors.joining(","))
    );

    repository.save(ambiente);

    return indices;
  }
}