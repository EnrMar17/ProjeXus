package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Equipo;

import java.util.List;
import java.util.Optional;

public interface EquipoService {
    Equipo guardar(Equipo equipo);
    Optional<Equipo> buscarPorNombre(String nombre);
    List<Equipo> obtenerTodos();
}

