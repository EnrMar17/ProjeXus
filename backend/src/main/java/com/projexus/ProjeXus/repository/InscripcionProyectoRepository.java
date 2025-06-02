package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.InscripcionProyecto;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

import jakarta.transaction.Transactional;

public interface InscripcionProyectoRepository extends JpaRepository<InscripcionProyecto, Long> {
    boolean existsByUsuario_IdAndProyecto_Id(Long usuarioId, Long proyectoId);

    void deleteByUsuario_IdAndProyecto_Id(Long usuarioId, Long proyectoId);

    List<InscripcionProyecto> findByUsuario_Id(Long usuarioId);
    
    List<InscripcionProyecto> findByProyectoId(Long proyectoId);
    @Modifying
    @Transactional
    @Query("DELETE FROM InscripcionProyecto ip WHERE ip.proyecto.id = :proyectoId")
    void deleteByProyectoId(Long proyectoId);

}