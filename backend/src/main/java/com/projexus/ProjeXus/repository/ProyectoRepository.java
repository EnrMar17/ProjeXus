package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProyectoRepository extends JpaRepository<Proyecto, Integer> {
    List<Proyecto> findByCorreo(String correo);

    List<Proyecto> findByEquipo_Id(Long equipoId);

    @Query("SELECT ip.proyecto FROM InscripcionProyecto ip WHERE ip.usuario.id = :usuarioId")
    List<Proyecto> findProyectosByUsuarioId(@Param("usuarioId") Long usuarioId);

    // El de investigador lo puedes dejar si lo usas para otra cosa:
    @Query("SELECT p FROM Proyecto p " +
            "JOIN ConvocatoriaInvestigador ci ON ci.convocatoria.id = p.convocatoria.id " +
            "WHERE ci.investigador.id = :usuarioId")
    List<Proyecto> findProyectosAsignadosPorInvestigador(@Param("usuarioId") Long usuarioId);

    @Query("SELECT p.convocatoria.nombre, COUNT(p) FROM Proyecto p GROUP BY p.convocatoria.nombre")
    List<Object[]> contarProyectosPorConvocatoria();

    @Query("SELECT p.convocatoria.nombre, COUNT(p) as total FROM Proyecto p GROUP BY p.convocatoria.nombre ORDER BY total DESC LIMIT 1")
    Object[] obtenerConvocatoriaMasPopular();

    public Object findById(Long proyectoId);
}
