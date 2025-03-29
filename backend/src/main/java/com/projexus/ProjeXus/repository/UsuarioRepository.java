package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

<<<<<<< Updated upstream
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    //Metodos
    Optional<Usuario> findByCorreo(String correo);
=======
@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Usuario findByCorreo(String correo);

>>>>>>> Stashed changes
}
