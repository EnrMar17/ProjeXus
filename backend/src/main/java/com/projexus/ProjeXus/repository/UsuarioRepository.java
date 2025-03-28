package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    //Metodos
    Optional<Usuario> findByCorreo(String correo);
}
