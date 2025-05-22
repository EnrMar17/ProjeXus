package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvestigadorRepository extends JpaRepository<Investigador, Long> {
    boolean existsByUsuario(Usuario usuario);
    Investigador findByUsuario(Usuario usuario);
    Investigador findByUsuarioId(Long usuarioId);
}
