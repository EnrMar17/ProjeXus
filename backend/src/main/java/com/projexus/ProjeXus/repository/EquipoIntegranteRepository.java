package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.EquipoIntegrante;
import com.projexus.ProjeXus.model.EquipoIntegranteId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EquipoIntegranteRepository extends JpaRepository<EquipoIntegrante, EquipoIntegranteId> {
    List<EquipoIntegrante> findByUsuarioId(Integer usuarioId);

    List<EquipoIntegrante> findByEquipoId(Integer equipoId);

    Optional<EquipoIntegrante> findByEquipoIdAndUsuarioId(Integer equipoId, Integer usuarioId);

    // Para saber si el usuario ya está en un equipo de cierto proyecto
    @Query("SELECT ei FROM EquipoIntegrante ei WHERE ei.usuario.id = :usuarioId AND ei.equipo.proyecto.id = :proyectoId")
    List<EquipoIntegrante> findByUsuarioIdAndProyectoId(@Param("usuarioId") Integer usuarioId,
            @Param("proyectoId") Integer proyectoId);

    int countByEquipoId(Long equipoId);

    List<EquipoIntegrante> findByUsuarioId(Long usuarioId);

    List<EquipoIntegrante> findByEquipoId(Long equipoId);
}
