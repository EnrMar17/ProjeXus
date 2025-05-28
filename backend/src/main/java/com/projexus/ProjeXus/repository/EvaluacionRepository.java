package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Evaluacion;
import com.projexus.ProjeXus.model.Fase;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EvaluacionRepository extends JpaRepository<Evaluacion, Long> {

    // ✅ Verificar si ya evaluó el mismo proyecto en la misma fase
    boolean existsByInvestigadorAndProyectoAndFase(Usuario investigador, Proyecto proyecto, Fase fase);

    // Optional<Evaluacion> findByUsuarioAndConvocatoria(Usuario usuario,
    // Convocatoria convocatoria);

    // ✅ Buscar evaluación específica por juez, proyecto y fase
    Optional<Evaluacion> findByInvestigadorAndProyectoAndFase(Usuario investigador, Proyecto proyecto, Fase fase);
}
