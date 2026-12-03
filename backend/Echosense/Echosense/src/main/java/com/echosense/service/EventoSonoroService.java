package com.echosense.service;

import com.echosense.dto.EventoSonoroRequestdto;
import com.echosense.model.Ambiente;
import com.echosense.model.EventoSonoro;
import com.echosense.model.FeedbackEvento;
import com.echosense.model.TipoSom;
import com.echosense.model.Usuario;
import com.echosense.repository.AmbienteRepository;
import com.echosense.repository.EventoSonoroRepository;
import com.echosense.repository.TipoSomRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;
import java.util.Locale;

@Service
@Transactional
public class EventoSonoroService {

    private final EventoSonoroRepository eventoSonoroRepository;
    private final TipoSomRepository tipoSomRepository;
    private final AmbienteRepository ambienteRepository;

    public EventoSonoroService(
            EventoSonoroRepository eventoSonoroRepository,
            TipoSomRepository tipoSomRepository,
            AmbienteRepository ambienteRepository) {

        this.eventoSonoroRepository = eventoSonoroRepository;
        this.tipoSomRepository = tipoSomRepository;
        this.ambienteRepository = ambienteRepository;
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

    // Registrar detecção sonora

    public EventoSonoro registrarEvento(
            EventoSonoroRequestdto dto) {

        Usuario usuario = obterUsuarioAutenticado();

        Ambiente ambiente = ambienteRepository
                .findById(dto.getIdAmbiente())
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

        EventoSonoro evento = new EventoSonoro();

        evento.setConfianca(dto.getNivelConfianca());

        if (dto.getDataHora() != null) {
            evento.setDataHora(dto.getDataHora());
        }

        evento.setAmbiente(ambiente);
        evento.setUsuario(ambiente.getUsuario());

        String nomeSom = dto.getTipoSom().trim();

        TipoSom tipoEncontrado = tipoSomRepository
                .findByNomeSom(nomeSom)
                .orElseGet(() -> {

                    TipoSom novoTipo = new TipoSom();

                    novoTipo.setNomeSom(nomeSom);
                    novoTipo.setCategoria("Geral");

                    return tipoSomRepository.save(novoTipo);
                });

        evento.setTipoSom(tipoEncontrado);

        return eventoSonoroRepository.save(evento);
    }

    // Buscar evento do próprio usuário

    @Transactional(readOnly = true)
    public EventoSonoro buscarPorId(Long id) {

        Usuario usuario = obterUsuarioAutenticado();

        EventoSonoro evento = eventoSonoroRepository
                .findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evento sonoro não encontrado"
                ));

        if (!Objects.equals(
                evento.getUsuario().getId(),
                usuario.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso não autorizado"
            );
        }

        return evento;
    }

    // Consultar histórico real

    @Transactional(readOnly = true)
    public List<EventoSonoro> listarHistorico() {

        Usuario usuario = obterUsuarioAutenticado();

        return eventoSonoroRepository
                .findByUsuarioIdOrderByDataHoraDesc(
                        usuario.getId()
                );
    }

    // Excluir evento

    public void excluir(Long id) {

        EventoSonoro evento = buscarPorId(id);

        eventoSonoroRepository.delete(evento);
    }

    // Atualizar feedback

    public void atualizarFeedback(
            Long id,
            String feedbackStr) {

        EventoSonoro evento = buscarPorId(id);

        FeedbackEvento feedback;

        try {

            feedback = FeedbackEvento.valueOf(
                    feedbackStr.toUpperCase(Locale.ROOT)
            );

        } catch (IllegalArgumentException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Feedback inválido"
            );
        }

        evento.setFeedback(feedback);

        eventoSonoroRepository.save(evento);
    }
}