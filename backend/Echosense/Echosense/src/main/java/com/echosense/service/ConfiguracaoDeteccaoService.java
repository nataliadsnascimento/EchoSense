package com.echosense.service;

import com.echosense.model.Usuario;
import com.echosense.model.ConfiguracaoUsuario;
import com.echosense.repository.ConfiguracaoUsuarioRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;

@Service
@Transactional
public class ConfiguracaoDeteccaoService {

    private final ConfiguracaoUsuarioRepository repository;

    private final EntityManager entityManager;

    private static final Set<Integer> VALORES_PERMITIDOS =
            Set.of(50, 60, 70, 80, 90);

    public ConfiguracaoDeteccaoService(
            ConfiguracaoUsuarioRepository repository,
            EntityManager entityManager) {

        this.repository = repository;
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public int consultarConfianca(Long usuarioId) {

        return repository
                .findByUsuarioId(usuarioId)
                .map(ConfiguracaoUsuario::getConfiancaMinima)
                .orElse(60);
    }

    public int atualizarConfianca(
            Long usuarioId,
            Integer confianca) {

        if (confianca == null ||
                !VALORES_PERMITIDOS.contains(confianca)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Confiança mínima inválida"
            );
        }

        Usuario usuario = entityManager.find(
                Usuario.class,
                usuarioId,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (usuario == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Usuário não encontrado"
            );
        }

        ConfiguracaoUsuario configuracao =
                repository.findByUsuarioId(usuarioId)
                        .orElseGet(() -> {

                            ConfiguracaoUsuario nova =
                                    new ConfiguracaoUsuario();

                            nova.setUsuario(usuario);

                            return nova;
                        });

        configuracao.setConfiancaMinima(confianca);

        repository.save(configuracao);

        return confianca;
    }
}