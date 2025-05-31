package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Equipo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    Optional<Equipo> findByNombre(String nombre);

    Optional<Equipo> findByCodInvitacion(String codInvitacion);

    List<Equipo> findByActivoTrue();

    // Si algún día necesitas filtrar por líder
    // List<Equipo> findByLiderId(Long liderId);

    // No pongas métodos que devuelvan EquipoIntegrante aquí.
}
