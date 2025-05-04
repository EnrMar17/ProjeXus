// CambioProyectoRepository.java
package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CambioProyectoRepository extends JpaRepository<CambioProyecto, Long> {
    List<CambioProyecto> findByProyecto(Proyecto proyecto);
}
