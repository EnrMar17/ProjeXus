package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.ActividadReciente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository

public interface ActividadRecienteRepository extends JpaRepository<ActividadReciente, Long> {
    List<ActividadReciente> findTop10ByOrderByFechaDesc();

    @Query(value = "SELECT * FROM actividad_reciente ORDER BY fecha DESC LIMIT :limite", nativeQuery = true)
    List<ActividadReciente> findTopNByOrderByFechaDesc(@Param("limite") int limite);
}
