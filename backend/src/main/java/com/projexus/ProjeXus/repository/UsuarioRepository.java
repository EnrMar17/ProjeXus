package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    // Agregar metodos a futuro
}
