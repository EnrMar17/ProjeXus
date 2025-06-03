package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


public interface InvestigadorRepository extends JpaRepository<Investigador, Long> {
    boolean existsByUsuario(Usuario usuario);
    Investigador findByUsuario(Usuario usuario);
    Investigador findByUsuarioId(Long usuarioId);
    List<Investigador> findByEstatusValidacionFalse();
    List<Investigador> findByEstatusValidacionTrue();

    

}
