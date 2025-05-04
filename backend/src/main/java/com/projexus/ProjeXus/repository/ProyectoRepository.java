package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProyectoRepository extends JpaRepository<Proyecto, Integer> {
    List<Proyecto> findByCorreo(String correo); // si tienes campo correo, o ajusta el nombre
}
