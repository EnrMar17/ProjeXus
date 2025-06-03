package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.InscripcionProyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import jakarta.transaction.Transactional;
import java.util.List;
import java.util.Optional;

public interface InscripcionProyectoRepository extends JpaRepository<InscripcionProyecto, Long> {

    boolean existsByUsuario_IdAndProyecto_Id(Long usuarioId, Long proyectoId);

    List<InscripcionProyecto> findByProyecto_Convocatoria_Id(Long convocatoriaId);

    void deleteByUsuario_IdAndProyecto_Id(Long usuarioId, Long proyectoId);

    List<InscripcionProyecto> findByUsuario_Id(Long usuarioId);

    List<InscripcionProyecto> findByProyectoId(Long proyectoId);

    Optional<InscripcionProyecto> findByUsuario_IdAndProyecto_Convocatoria_Id(Long usuarioId, Long convocatoriaId);

    @Modifying
    @Transactional
    @Query("DELETE FROM InscripcionProyecto ip WHERE ip.proyecto.id = :proyectoId")
    void deleteByProyectoId(Long proyectoId);
}
