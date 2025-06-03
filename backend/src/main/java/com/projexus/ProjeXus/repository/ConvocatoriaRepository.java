package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Convocatoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.List;

public interface ConvocatoriaRepository extends JpaRepository<Convocatoria, Long> {
    Optional<Convocatoria> findByNombre(String nombre);

    List<Convocatoria> findTop5ByOrderByFechaPublicacionDesc();

    @Query("SELECT c FROM Convocatoria c WHERE " +
            "(c.fechaCierreRegistro > CURRENT_DATE OR c.fechaPublicacionResultados > CURRENT_DATE OR c.fechaCierreOficial > CURRENT_DATE) "
            +
            "ORDER BY " +
            "LEAST(" +
            "   COALESCE(c.fechaCierreRegistro, '9999-12-31'), " +
            "   COALESCE(c.fechaPublicacionResultados, '9999-12-31'), " +
            "   COALESCE(c.fechaCierreOficial, '9999-12-31')" +
            ") ASC")
    List<Convocatoria> findConvocatoriasConEventosProximos();

    long countByEstado(String estado);

    @Query("SELECT COUNT(c) FROM Convocatoria c WHERE c.faseTipoId = 7")
    Long contarConvocatoriasFinalizadas();

}