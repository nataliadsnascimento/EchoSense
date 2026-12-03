package com.echosense.repository;

import com.echosense.model.Ambiente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AmbienteRepository extends JpaRepository<Ambiente, Long> {

    List<Ambiente> findByUsuarioId(Long usuarioId);

    // Ambientes do usuário + ambientes padrão (usuario == null)
    @Query("SELECT a FROM Ambiente a WHERE a.usuario IS NULL OR a.usuario.id = :usuarioId")
    List<Ambiente> findDoUsuarioEPadroes(@Param("usuarioId") Long usuarioId);
}