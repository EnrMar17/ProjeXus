package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Fase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


import java.util.Optional;

@Repository
public interface FaseRepository extends JpaRepository<Fase, Long> {
    Optional<Fase> findFirstByConvocatoriaIdOrderByIdDesc(Long convocatoriaId);
     Optional<Fase> findByConvocatoriaId(Long convocatoriaId);
    
}
