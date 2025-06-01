package com.projexus.ProjeXus.repository;

import java.util.Optional;
import com.projexus.ProjeXus.model.Usuario;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    boolean existsByCorreo(String correo);

    Usuario findByCorreo(String correo);

    Usuario findByTokenVerificacion(String tokenVerificacion);

    Usuario findByTokenRecuperacion(String tokenRecuperacion); // ✅ nuevo método

    // long countByEquipoId(Long equipoId);

    // List<Usuario> findByEquipo_Id(Long equipoId);

    // List<Usuario> findByConvocatoria_Id(Long convocatoriaId); // ✅ CORRECTO

    Optional<Usuario> findUsuarioOptionalByCorreo(String correo);

    @Query("SELECT u FROM Usuario u JOIN InscripcionConvocatoria ic ON u.id = ic.usuario.id WHERE ic.convocatoria.id = :convocatoriaId")
    List<Usuario> findUsuariosInscritosEnConvocatoria(@Param("convocatoriaId") Long convocatoriaId);

    @Query(value = """
                SELECT u.* FROM usuario u
                JOIN inscripcion_convocatoria ic ON u.id = ic.usuario_id
                WHERE ic.convocatoria_id = :convocatoriaId
            """, nativeQuery = true)
    List<Usuario> buscarPorInscripcion(@Param("convocatoriaId") Long convocatoriaId);

    long countByRol(String rol);

    long countByRolAndSexo(String rol, String sexo);

}
