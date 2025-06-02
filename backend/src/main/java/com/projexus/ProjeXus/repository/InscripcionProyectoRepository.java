package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.InscripcionProyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InscripcionProyectoRepository extends JpaRepository<InscripcionProyecto, Long> {
    boolean existsByUsuario_IdAndProyecto_Id(Long usuarioId, Long proyectoId);

    void deleteByUsuario_IdAndProyecto_Id(Long usuarioId, Long proyectoId);

    List<InscripcionProyecto> findByUsuario_Id(Long usuarioId);
    
    List<InscripcionProyecto> findByProyectoId(Long proyectoId);

}