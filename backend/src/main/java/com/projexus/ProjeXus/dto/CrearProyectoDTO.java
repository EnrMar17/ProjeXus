package com.projexus.ProjeXus.dto;

import java.time.LocalDate;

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
    private Long convocatoriaId;


public void setConvocatoriaId(Long convocatoriaId) {
    this.convocatoriaId = convocatoriaId;
}

 public String getTitulo() {
        return titulo;
    }

    public String getCategoria() {
        return categoria;
    }

    public String getImpacto() {
        return impacto;
    }

    public String getResumen() {
        return resumen;
    }

    public String getPalabrasClave() {
        return palabrasClave;
    }

    public String getPresupuesto() {
        return presupuesto;
    }

    public String getMetodologia() {
        return metodologia;
    }

    public String getImpacto_social() {
        return impacto_social;
    }

    public Long getConvocatoriaId() {
        return convocatoriaId;
    }

    public String getFechaRegistro() {
        return fechaRegistro;
    }

    // Setters
    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public void setImpacto(String impacto) {
        this.impacto = impacto;
    }

    public void setResumen(String resumen) {
        this.resumen = resumen;
    }

    public void setPalabrasClave(String palabrasClave) {
        this.palabrasClave = palabrasClave;
    }

    public void setPresupuesto(String presupuesto) {
        this.presupuesto = presupuesto;
    }

    public void setMetodologia(String metodologia) {
        this.metodologia = metodologia;
    }

    public void setImpacto_social(String impacto_social) {
        this.impacto_social = impacto_social;
    }

    public String getInstitucion() {
    return institucion;
}

public void setInstitucion(String institucion) {
    this.institucion = institucion;
}

public String getArea_conocimiento() {
    return area_conocimiento;
}

public void setArea_conocimiento(String area_conocimiento) {
    this.area_conocimiento = area_conocimiento;
}

}
