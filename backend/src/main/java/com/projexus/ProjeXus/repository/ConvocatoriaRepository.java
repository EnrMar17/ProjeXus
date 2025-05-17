package com.projexus.ProjeXus.repository;


import com.projexus.ProjeXus.model.Convocatoria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ConvocatoriaRepository extends JpaRepository<Convocatoria, Long> {
    Optional<Convocatoria> findByNombre(String nombre);
}