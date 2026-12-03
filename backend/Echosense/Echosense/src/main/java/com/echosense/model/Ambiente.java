package com.echosense.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Entity
@Table(name = "ambiente")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Ambiente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_ambiente")
    private Long id;

    @Column(name = "nome_ambiente", nullable = false, length = 100)
    private String nomeAmbiente;

    @Column(name = "tipo_ambiente", nullable = false)
    private String tipoAmbiente;

    @Column(name = "sons_monitorados", columnDefinition = "TEXT")
    private String sonsMonitorados;

    @ManyToOne
    @JoinColumn(name = "id_usuario")
    @JsonIgnore
    private Usuario usuario;

    @ManyToOne
    @JoinColumn(name = "id_configuracao")
    @JsonIgnore
    private ConfiguracaoUsuario configuracao;

    @OneToMany(mappedBy = "ambiente", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<EventoSonoro> eventos;

    @OneToMany(mappedBy = "ambiente", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Historico> historicos;

    @Transient
    public boolean isPadrao() {
        return usuario == null;
    }
}