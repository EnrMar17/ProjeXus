package com.projexus.ProjeXus.dto;

import java.time.LocalDate;
import java.util.List;

public class RubricaDTO {
    private Long id;
    private String nombre;
    private String descripcion;
    private Integer puntajeMaximo;
    private LocalDate fechaCreacion;
    private List<CriterioEvaluacionDTO> criterios;

    // Getters y setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public Integer getPuntajeMaximo() { return puntajeMaximo; }
    public void setPuntajeMaximo(Integer puntajeMaximo) { this.puntajeMaximo = puntajeMaximo; }

    public LocalDate getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDate fechaCreacion) { this.fechaCreacion = fechaCreacion; }

    public List<CriterioEvaluacionDTO> getCriterios() { return criterios; }
    public void setCriterios(List<CriterioEvaluacionDTO> criterios) { this.criterios = criterios; }
}
