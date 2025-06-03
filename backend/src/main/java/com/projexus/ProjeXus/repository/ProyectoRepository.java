package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.InscripcionProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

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

        Optional<Proyecto> findById(Long id);

        // PARA VER LO DE LOS RECONOCIMIENTOS Y LAS FASES
        Optional<Proyecto> findByTitulo(String titulo);

        @Query("SELECT p FROM Proyecto p WHERE p.convocatoria.id = :convocatoriaId ORDER BY p.calificacionRegional DESC")
        List<Proyecto> findTopByConvocatoriaOrderByCalificacionRegionalDesc(
                        @Param("convocatoriaId") Long convocatoriaId,
                        Pageable pageable);

        @Query("SELECT p FROM Proyecto p WHERE p.convocatoria.id = :convocatoriaId ORDER BY p.calificacionEstatal DESC")
        List<Proyecto> findTopByConvocatoriaOrderByCalificacionEstatalDesc(@Param("convocatoriaId") Long convocatoriaId,
                        Pageable pageable);

        @Query("SELECT p FROM Proyecto p WHERE p.convocatoria.id = :convocatoriaId ORDER BY p.calificacionNacional DESC")
        List<Proyecto> findTopByConvocatoriaOrderByCalificacionNacionalDesc(
                        @Param("convocatoriaId") Long convocatoriaId,
                        Pageable pageable);

}
