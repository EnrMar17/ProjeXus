package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Proyecto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String titulo;
    private String categoria;
    private String impacto;
    private String resumen;
    private String palabrasClave;
    private String presupuesto;
    private String institucion;
    private String fechaRegistro;
    private String estado;
    private String correo;
    private String area_conocimiento;
    private String metodologia;
    private String impacto_social;

    @ManyToOne
    @JoinColumn(name = "equipo_id")
    private Equipo equipo;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "fase_id")
    private Fase fase;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "fase_tipo_id")
    private FaseTipo faseTipo;

    @ManyToOne
    @JoinColumn(name = "convocatoria_id")
    private Convocatoria convocatoria;

    @Column(name = "calificacion_regional")
    private Double calificacionRegional;

    @Column(name = "calificacion_estatal")
    private Double calificacionEstatal;

    @Column(name = "calificacion_nacional")
    private Double calificacionNacional;

    @Column(name = "comentarios_generales", columnDefinition = "TEXT")
    private String comentariosGenerales;

    @Column(name = "evaluaciones_realizadas")
    private Integer evaluacionesRealizadas;

    // Setters adicionales explícitos (opcional si usas Lombok)
    public void setCalificacionRegional(Double c) {
        this.calificacionRegional = c;
    }

    public void setCalificacionEstatal(Double c) {
        this.calificacionEstatal = c;
    }

    public void setCalificacionNacional(Double c) {
        this.calificacionNacional = c;
    }

    public void setComentariosGenerales(String comentarios) {
        this.comentariosGenerales = comentarios;
    }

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

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public void setFechaRegistro(String fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }

    public void setConvocatoria(Convocatoria convocatoria) {
        this.convocatoria = convocatoria;
    }

    public void setEvaluacionesRealizadas(Integer size) {
        this.evaluacionesRealizadas = size;
    }
}
