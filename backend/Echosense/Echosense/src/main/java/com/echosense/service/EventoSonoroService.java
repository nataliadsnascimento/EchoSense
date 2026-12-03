package com.echosense.service;

import com.echosense.dto.EventoSonoroRequestDto;
import com.echosense.model.Ambiente;
import com.echosense.model.EventoSonoro;
import com.echosense.model.FeedbackEvento;
import com.echosense.model.TipoSom;
import com.echosense.model.Usuario;
import com.echosense.repository.AmbienteRepository;
import com.echosense.repository.EventoSonoroRepository;
import com.echosense.repository.TipoSomRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EventoSonoroService {

    private final EventoSonoroRepository eventoSonoroRepository;
    private final TipoSomRepository tipoSomRepository;
    private final AmbienteRepository ambienteRepository;
    private final NotificacaoService notificacaoService;

    public EventoSonoroService(
            EventoSonoroRepository eventoSonoroRepository,
            TipoSomRepository tipoSomRepository,
            AmbienteRepository ambienteRepository,
            NotificacaoService notificacaoService) {

        this.eventoSonoroRepository = eventoSonoroRepository;
        this.tipoSomRepository = tipoSomRepository;
        this.ambienteRepository = ambienteRepository;
        this.notificacaoService = notificacaoService;
    }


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

    @Transactional
    public EventoSonoro registrarEvento(EventoSonoroRequestDto dto) {

        EventoSonoro evento = new EventoSonoro();

        evento.setConfianca(dto.nivelConfianca());

        if (dto.dataHora() != null) {
            evento.setDataHora(dto.dataHora());
        }

        Ambiente ambiente = ambienteRepository
                .findById(dto.idAmbiente())
                .orElseThrow(() -> new RuntimeException(
                        "Erro: Ambiente não encontrado com ID "
                                + dto.idAmbiente()
                ));

        evento.setAmbiente(ambiente);

        Usuario usuario = obterUsuarioAutenticado();

        if (!ambiente.isPadrao() &&
                (ambiente.getUsuario() == null ||
                !java.util.Objects.equals(
                        ambiente.getUsuario().getId(),
                        usuario.getId()
                ))) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Acesso ao ambiente nao autorizado"
            );
        }

        evento.setUsuario(usuario);

        String nomeSom = dto.tipoSom();

        TipoSom tipo = tipoSomRepository.findByNomeSom(nomeSom)
                .orElseGet(() -> {
                    TipoSom novo = new TipoSom();
                    novo.setNomeSom(nomeSom);
                    novo.setCategoria("Geral");

                    return tipoSomRepository.save(novo);
                });

        evento.setTipoSom(tipo);

        EventoSonoro salvo = eventoSonoroRepository.save(evento);

        notificacaoService.criarParaEvento(salvo);

        return salvo;
    }

    @Transactional(readOnly = true)
    public EventoSonoro buscarPorId(Long id) {

        return eventoSonoroRepository
                .findByIdAndUsuarioId(
                        id,
                        obterUsuarioAutenticado().getId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Evento sonoro nao encontrado"
                ));
    }

    @Transactional(readOnly = true)
    public List<EventoSonoro> listarHistorico() {

        return eventoSonoroRepository
                .findByUsuarioIdOrderByDataHoraDesc(
                        obterUsuarioAutenticado().getId()
                );
    }

    @Transactional
    public void excluir(Long id) {

        EventoSonoro evento = buscarPorId(id);

        eventoSonoroRepository.delete(evento);
    }

    @Transactional
    public void atualizarFeedback(Long id, String feedbackStr) {

        EventoSonoro evento = buscarPorId(id);

        FeedbackEvento feedback = FeedbackEvento.valueOf(
                feedbackStr.toUpperCase()
        );

        evento.setFeedback(feedback);

        eventoSonoroRepository.save(evento);
    }
}
