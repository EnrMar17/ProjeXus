package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Reconocimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReconocimientoRepository extends JpaRepository<Reconocimiento, Long> {
    Reconocimiento findByClaveUnica(String claveUnica);

    List<Reconocimiento> findByConvocatoriaId(Long convocatoriaId);

    Optional<Reconocimiento> findByUsuarioIdAndConvocatoriaId(Long usuarioId, Long convocatoriaId);

}
