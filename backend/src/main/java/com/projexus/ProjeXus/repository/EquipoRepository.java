package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.Usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.List;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    Optional<Equipo> findByNombre(String nombre);

    Optional<Equipo> findByCodInvitacion(String codInvitacion);

    List<Equipo> findByActivoTrue();

    @Query("SELECT SIZE(e.usuarios) FROM Equipo e WHERE e.id = :equipoId")
    int countIntegrantesByEquipoId(@Param("equipoId") Long equipoId);

    boolean existsByUsuariosContainingAndConvocatoria(Usuario usuario, Convocatoria convocatoria);

}
