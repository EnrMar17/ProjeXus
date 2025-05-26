package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.EvaluacionRequestDTO;
import com.projexus.ProjeXus.model.Usuario;

public interface EvaluacionService {
    void registrarEvaluacion(EvaluacionRequestDTO dto, Usuario juez);
}
