package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Institucion;
import java.util.List;

public interface InstitucionService {
    List<Institucion> obtenerTodas();

    List<com.projexus.ProjeXus.dto.InstitucionResumenDTO> obtenerResumen();
    Institucion guardar(Institucion institucion);
    void eliminar(Integer id);
}
