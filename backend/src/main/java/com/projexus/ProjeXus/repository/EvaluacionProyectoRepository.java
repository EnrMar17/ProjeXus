package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface EvaluacionProyectoRepository extends JpaRepository<EvaluacionProyecto, Long> {
    List<EvaluacionProyecto> findByProyectoAndJuezAndFase(Proyecto proyecto, Investigador juez, Fase fase);
    List<EvaluacionProyecto> findByProyectoAndFase(Proyecto proyecto, Fase fase);
     List<EvaluacionProyecto> findByProyecto(Proyecto proyecto);
     @Query("SELECT e FROM EvaluacionProyecto e WHERE e.proyecto.id = :proyectoId AND e.fase.id = :faseId AND e.juez.id = :juezId")
List<EvaluacionProyecto> findByProyectoIdAndFaseIdAndJuezId(
    @Param("proyectoId") Long proyectoId,
    @Param("faseId") Long faseId,
    @Param("juezId") Long juezId
);

}
