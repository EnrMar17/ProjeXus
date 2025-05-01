package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Institucion;
import java.util.List;

public interface InstitucionService {
    List<Institucion> obtenerTodas();
    Institucion guardar(Institucion institucion);
    void eliminar(Integer id);
}
