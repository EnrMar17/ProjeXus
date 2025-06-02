package com.projexus.ProjeXus.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.projexus.ProjeXus.model.InscripcionConvocatoria;;

@Repository
public interface InscripcionConvocatoriaRepository
        extends JpaRepository<InscripcionConvocatoria, Long> {

    /** Cuenta cuántos usuarios están inscritos en una convocatoria */
    long countByConvocatoriaId(Long convocatoriaId);

    /** Verifica si ya existe inscripción previa */
    boolean existsByUsuarioIdAndConvocatoriaId(Long usuarioId, Long convocatoriaId);

    /** Obtiene todas las inscripciones de un usuario */
    List<InscripcionConvocatoria> findByUsuarioId(Long usuarioId);

    void deleteByUsuarioIdAndConvocatoriaId(Long usuarioId, Long convocatoriaId);

    @Query("SELECT COUNT(DISTINCT i.usuario.id) FROM InscripcionConvocatoria i")
    long contarParticipantesUnicos();
}