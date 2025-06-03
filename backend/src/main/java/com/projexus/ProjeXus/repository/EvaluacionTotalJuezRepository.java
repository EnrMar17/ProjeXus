package com.projexus.ProjeXus.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.projexus.ProjeXus.model.EvaluacionTotalJuez;

@Repository
public interface EvaluacionTotalJuezRepository extends JpaRepository<EvaluacionTotalJuez, UUID> {
    Optional<EvaluacionTotalJuez> findByProyectoIdAndJuezIdAndFaseTipoId(Long proyectoId, Long juezId, Long faseTipoId);

    List<EvaluacionTotalJuez> findByProyectoIdAndFaseTipoId(Long proyectoId, Long faseTipoId);

    List<EvaluacionTotalJuez> findByProyectoIdAndFaseTipoId(Integer id, Long faseTipoId);

    @Query("SELECT COUNT(e) FROM EvaluacionTotalJuez e")
    Long contarEvaluacionesCompletadas();

}
