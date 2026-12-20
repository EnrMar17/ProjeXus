package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.dto.InstitucionResumenDTO;
import com.projexus.ProjeXus.model.Institucion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface InstitucionRepository extends JpaRepository<Institucion, Integer> {

    /** Solo id y nombre: evita traer los campos largos (afiliaciones, información legal, etc.). */
    @Query("select new com.projexus.ProjeXus.dto.InstitucionResumenDTO(i.id, i.nombre) from Institucion i order by i.id")
    List<InstitucionResumenDTO> findResumen();
}
