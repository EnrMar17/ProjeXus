package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.EvaluacionRequestDTO;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;

import java.util.List;

public interface EvaluacionService {
    void registrarEvaluacion(EvaluacionRequestDTO dto, Usuario juez);

    List<Proyecto> obtenerMejoresProyectosPorFase(Long convocatoriaId, int limite, int faseTipoId);
}
