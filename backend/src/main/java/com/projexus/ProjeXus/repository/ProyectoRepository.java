package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ProyectoRepository extends JpaRepository<Proyecto, Integer> {
    List<Proyecto> findByCorreo(String correo); // si tienes campo correo, o ajusta el nombre

    List<Proyecto> findByEquipo_Id(Long equipoId);

    boolean existsByUsuarioAndConvocatoria(Usuario usuario, Convocatoria convocatoria);

    @Modifying
    @Transactional
    @Query("UPDATE Proyecto p SET p.equipo.id = :equipoId WHERE p.id = :proyectoId")
    void actualizarEquipoEnProyecto(@Param("proyectoId") Integer proyectoId, @Param("equipoId") Long equipoId);

    @Query("SELECT p FROM Proyecto p " +
            "JOIN ConvocatoriaInvestigador ci ON ci.convocatoria.id = p.convocatoria.id " +
            "WHERE ci.investigador.usuario.id = :usuarioId")
    List<Proyecto> findProyectosAsignadosPorInvestigador(@Param("usuarioId") Long usuarioId);

}
