package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.DocumentoUsuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;



public interface DocumentoUsuarioRepository extends JpaRepository<DocumentoUsuario, Long> {
    List<DocumentoUsuario> findByUsuarioId(Long usuarioId);
    Optional<DocumentoUsuario> findByUsuarioIdAndTipo(Long usuarioId, String tipo);
}
