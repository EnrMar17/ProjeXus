package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.CriterioEvaluacion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CriterioEvaluacionRepository extends JpaRepository<CriterioEvaluacion, Long> {
    List<CriterioEvaluacion> findByRubricaId(Long rubricaId);
}
