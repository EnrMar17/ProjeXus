package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Equipo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.List;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    Optional<Equipo> findByNombre(String nombre);

    Optional<Equipo> findByCodInvitacion(String codInvitacion);

    List<Equipo> findByActivoTrue();

    /**
     * Equipos activos con líder, institución, proyecto e integrantes en UNA sola consulta
     * (EquipoDTO los lee todos; con carga perezosa eran varias consultas por equipo).
     */
    @Query("select distinct e from Equipo e "
            + "left join fetch e.lider "
            + "left join fetch e.institucion "
            + "left join fetch e.proyecto p "
            + "left join fetch p.convocatoria c "
            + "left join fetch c.rubrica "
            + "left join fetch p.faseTipo "
            + "left join fetch e.integrantes "
            + "where e.activo = true order by e.id")
    List<Equipo> findActivosConDetalle();

    @Query("SELECT COUNT(e) FROM Equipo e")
    long contarTotalEquipos();
    // Si algún día necesitas filtrar por líder
    // List<Equipo> findByLiderId(Long liderId);

    // No pongas métodos que devuelvan EquipoIntegrante aquí.
}
