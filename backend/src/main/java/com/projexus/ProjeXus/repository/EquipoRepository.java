package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.Usuario;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    Optional<Equipo> findByNombre(String nombre);

    Optional<Equipo> findByCodInvitacion(String codInvitacion);

    List<Equipo> findByActivoTrue();

    boolean existsByIntegrantesContainingAndConvocatoria(Usuario usuario, Convocatoria convocatoria);

}
