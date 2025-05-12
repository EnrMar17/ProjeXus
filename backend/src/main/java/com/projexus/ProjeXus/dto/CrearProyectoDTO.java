package com.projexus.ProjeXus.dto;

import lombok.Data;

@Data
public class CrearProyectoDTO {
    private String titulo;
    private String categoria;
    private String impacto;
    private String resumen;
    private String palabrasClave;
    private String presupuesto;
    private String metodologia;
    private String impacto_social;
    private String institucion;
    private String area_conocimiento;
    private String fechaRegistro; 

    private Integer convocatoriaId;
}
