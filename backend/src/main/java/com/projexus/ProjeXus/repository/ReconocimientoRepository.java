package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Reconocimiento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReconocimientoRepository extends JpaRepository<Reconocimiento, Long> {
    Reconocimiento findByClaveUnica(String claveUnica);

}
