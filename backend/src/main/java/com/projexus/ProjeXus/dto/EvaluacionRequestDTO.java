package com.projexus.ProjeXus.dto;

import lombok.Data;

import java.util.List;

@Data
public class EvaluacionRequestDTO {

    private Integer proyectoId;
    private Long faseId;
    private Long rubricaId;
    private Double puntajeTotal;
    private String comentarioGeneral;

    private List<CriterioEvaluadoDTO> criterios;
}
