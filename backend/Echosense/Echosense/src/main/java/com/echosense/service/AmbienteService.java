package com.echosense.service;

import com.echosense.model.Ambiente;
import com.echosense.model.Usuario;
import com.echosense.model.ConfiguracaoUsuario;

import com.echosense.repository.AmbienteRepository;
import com.echosense.repository.ConfiguracaoUsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class AmbienteService {

    private final AmbienteRepository ambienteRepository;

    private final ConfiguracaoUsuarioRepository configuracaoRepository;

    private final EntityManager entityManager;

    public AmbienteService(
            AmbienteRepository ambienteRepository,
            ConfiguracaoUsuarioRepository configuracaoRepository,
            EntityManager entityManager) {

        this.ambienteRepository = ambienteRepository;
        this.configuracaoRepository = configuracaoRepository;
        this.entityManager = entityManager;
    }

    // Recuperar usuário autenticado

    private Usuario obterUsuarioAutenticado() {

        var autenticacao = SecurityContextHolder
                .getContext()
                .getAuthentication();

        if (autenticacao == null ||
                !(autenticacao.getPrincipal() instanceof Usuario usuario)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Usuário não autenticado"
            );
        }

        return usuario;
    }

    // Listar ambientes do próprio usuário

    @Transactional(readOnly = true)
    public List<Ambiente> listarPorUsuario(Long usuarioId) {

        Usuario usuario = obterUsuarioAutenticado();

        if (!Objects.equals(usuario.getId(), usuarioId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso não autorizado"
            );
        }

        return ambienteRepository.findByUsuarioId(usuarioId);
    }

    // Buscar ambiente

    @Transactional(readOnly = true)
    public Ambiente buscarPorId(Long id) {

        Usuario usuario = obterUsuarioAutenticado();

        Ambiente ambiente = ambienteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ambiente não encontrado"
                ));

        if (!Objects.equals(
                ambiente.getUsuario().getId(),
                usuario.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso não autorizado"
            );
        }

        return ambiente;
    }

    // Validar ambiente

    private void validarAmbiente(Ambiente ambiente) {

        if (ambiente.getNomeAmbiente() == null ||
                ambiente.getNomeAmbiente().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O nome do ambiente é obrigatório"
            );
        }

        if (ambiente.getTipoAmbiente() == null ||
                ambiente.getTipoAmbiente().toString().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O tipo do ambiente é obrigatório"
            );
        }
    }

    // Criar ou recuperar ambiente existente

    public Ambiente criarAmbiente(Ambiente ambiente) {

        validarAmbiente(ambiente);

        Usuario autenticado = obterUsuarioAutenticado();

        Usuario usuario = entityManager.find(
                Usuario.class,
                autenticado.getId(),
                LockModeType.PESSIMISTIC_WRITE
        );

        if (usuario == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Usuário não encontrado"
            );
        }

        String nome = ambiente.getNomeAmbiente().trim();

        // Evitar ambientes duplicados

        var ambienteExistente = ambienteRepository
                .findByUsuarioId(usuario.getId())
                .stream()
                .filter(item ->
                        item.getNomeAmbiente().equalsIgnoreCase(nome) &&
                        Objects.equals(
                                item.getTipoAmbiente(),
                                ambiente.getTipoAmbiente()
                        )
                )
                .findFirst();

        if (ambienteExistente.isPresent()) {
            return ambienteExistente.get();
        }

        // Recuperar ou criar configuração

        ConfiguracaoUsuario configuracao =
                configuracaoRepository
                        .findByUsuarioId(usuario.getId())
                        .orElseGet(() -> {

                            ConfiguracaoUsuario nova =
                                    new ConfiguracaoUsuario();

                            nova.setUsuario(usuario);

                            return configuracaoRepository.save(nova);
                        });

        // Criar ambiente vinculado à conta

        Ambiente novoAmbiente = new Ambiente();

        novoAmbiente.setNomeAmbiente(nome);

        novoAmbiente.setTipoAmbiente(
                ambiente.getTipoAmbiente()
        );

        novoAmbiente.setUsuario(usuario);

        novoAmbiente.setConfiguracao(configuracao);

        return ambienteRepository.save(novoAmbiente);
    }

    // Atualizar ambiente

    public Ambiente atualizarAmbiente(
            Long id,
            Ambiente ambienteAtualizado) {

        validarAmbiente(ambienteAtualizado);

        Ambiente ambiente = buscarPorId(id);

        ambiente.setNomeAmbiente(
                ambienteAtualizado.getNomeAmbiente().trim()
        );

        ambiente.setTipoAmbiente(
                ambienteAtualizado.getTipoAmbiente()
        );

        return ambienteRepository.save(ambiente);
    }

    // Excluir ambiente

    public void deletarAmbiente(Long id) {

        Ambiente ambiente = buscarPorId(id);

        ambienteRepository.delete(ambiente);
    }
}