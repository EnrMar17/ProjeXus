package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Usuario;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Usuario findByCorreo(String correo);
    Usuario findByTokenVerificacion(String tokenVerificacion);
    Usuario findByTokenRecuperacion(String tokenRecuperacion); // ✅ nuevo método
    long countByEquipoId(Long equipoId);
    List<Usuario> findByEquipo_Id(Long equipoId);
}
