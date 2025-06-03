package com.projexus.ProjeXus.model;

import jakarta.persistence.*;

@Entity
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

    // @ManyToOne(fetch = FetchType.EAGER)
    // @JoinColumn(name = "fase_id")
    // private Fase fase;

    @Column(name = "documentos")
    private String documentos; // Link al PDF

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
    private Integer evaluacionesRealizadas = 0;

    // ======= GETTERS & SETTERS =======

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getImpacto() {
        return impacto;
    }

    public void setImpacto(String impacto) {
        this.impacto = impacto;
    }

    public String getResumen() {
        return resumen;
    }

    public void setResumen(String resumen) {
        this.resumen = resumen;
    }

    public String getPalabrasClave() {
        return palabrasClave;
    }

    public void setPalabrasClave(String palabrasClave) {
        this.palabrasClave = palabrasClave;
    }

    public String getPresupuesto() {
        return presupuesto;
    }

    public void setPresupuesto(String presupuesto) {
        this.presupuesto = presupuesto;
    }

    public String getInstitucion() {
        return institucion;
    }

    public void setInstitucion(String institucion) {
        this.institucion = institucion;
    }

    public String getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(String fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getArea_conocimiento() {
        return area_conocimiento;
    }

    public void setArea_conocimiento(String area_conocimiento) {
        this.area_conocimiento = area_conocimiento;
    }

    public String getMetodologia() {
        return metodologia;
    }

    public void setMetodologia(String metodologia) {
        this.metodologia = metodologia;
    }

    public String getImpacto_social() {
        return impacto_social;
    }

    public void setImpacto_social(String impacto_social) {
        this.impacto_social = impacto_social;
    }

    public Equipo getEquipo() {
        return equipo;
    }

    public void setEquipo(Equipo equipo) {
        this.equipo = equipo;
    }

    public Long getFaseTipoId() {
        return faseTipo != null ? faseTipo.getId() : null;
    }

    /*
     * public Fase getFase() {
     * return fase;
     * }
     * 
     * public void setFase(Fase fase) {
     * this.fase = fase;
     * }
     */

    public String getDocumentos() {
        return documentos;
    }

    public void setDocumentos(String documentos) {
        this.documentos = documentos;
    }

    public FaseTipo getFaseTipo() {
        return faseTipo;
    }

    public void setFaseTipo(FaseTipo faseTipo) {
        this.faseTipo = faseTipo;
    }

    public Convocatoria getConvocatoria() {
        return convocatoria;
    }

    public void setConvocatoria(Convocatoria convocatoria) {
        this.convocatoria = convocatoria;
    }

    public Double getCalificacionRegional() {
        return calificacionRegional;
    }

    public void setCalificacionRegional(Double calificacionRegional) {
        this.calificacionRegional = calificacionRegional;
    }

    public Double getCalificacionEstatal() {
        return calificacionEstatal;
    }

    public void setCalificacionEstatal(Double calificacionEstatal) {
        this.calificacionEstatal = calificacionEstatal;
    }

    public Double getCalificacionNacional() {
        return calificacionNacional;
    }

    public void setCalificacionNacional(Double calificacionNacional) {
        this.calificacionNacional = calificacionNacional;
    }

    public String getComentariosGenerales() {
        return comentariosGenerales;
    }

    public void setComentariosGenerales(String comentariosGenerales) {
        this.comentariosGenerales = comentariosGenerales;
    }

    public Integer getEvaluacionesRealizadas() {
        return evaluacionesRealizadas;
    }

    public void setEvaluacionesRealizadas(Integer evaluacionesRealizadas) {
        this.evaluacionesRealizadas = evaluacionesRealizadas;
    }
}