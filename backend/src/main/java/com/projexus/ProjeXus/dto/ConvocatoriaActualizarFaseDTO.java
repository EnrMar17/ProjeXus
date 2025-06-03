package com.projexus.ProjeXus.dto;

import java.time.LocalDate;

import lombok.Data;

@Data
public class ConvocatoriaActualizarFaseDTO {
    private Integer faseTipoId;
    private LocalDate fechaInicioFase;
    private LocalDate fechaCierreFase;
    private LocalDate fechaInicioEvaluacion;
    private LocalDate fechaCierreEvaluacion;
    private LocalDate fechaPublicacionResultados;
    private LocalDate fechaCierreOficial;
}
