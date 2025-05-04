package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Proyecto;
import java.util.List;

public interface ProyectoService {
    List<Proyecto> obtenerPorCorreo(String correo);
    Proyecto guardar(Proyecto proyecto);
    void eliminar(Integer id);
}


