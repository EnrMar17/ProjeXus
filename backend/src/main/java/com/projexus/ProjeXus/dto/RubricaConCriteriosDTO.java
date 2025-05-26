package com.projexus.ProjeXus.dto;

import lombok.Data;
import java.util.List;

@Data
public class RubricaConCriteriosDTO {
    private Long rubricaId;
    private String nombre;
    private String descripcion;
    private Integer puntajeMaximo;
    private List<CriterioEvaluacionDTO> criterios;
}
