package com.projexus.ProjeXus.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;

public class CrearConvocatoriaDTO {

    private String nombre;
    private String descripcion;
    private String modalidad;
    private String requisitos;
    private String documentosRequeridos;
    private String restriccionesParticipacion;

    private String estado;
    private String correoContacto;
    private String telefonoContacto;
    private Integer anioEdicion;
    private String emisor;
    private Integer maximoIntegrantes;
    private Integer maximoJueces;
    private String aclaracionesModalidad;
    private Long rubricaId;
    private Long faseTipoId;
    private String faseNombre;
    private String area;
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaPublicacion;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaAperturaRegistro;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaCierreRegistro;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaInicioFase;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaCierreFase;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaInicioEvaluacion;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaCierreEvaluacion;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaPublicacionResultados;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaCierreOficial;

    private String imagenUrl;

    // Getters y Setters
    public Long getRubricaId() {
        return rubricaId;
    }

    public void setRubricaId(Long rubricaId) {
        this.rubricaId = rubricaId;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getModalidad() {
        return modalidad;
    }

    public void setModalidad(String modalidad) {
        this.modalidad = modalidad;
    }

    public String getRequisitos() {
        return requisitos;
    }

    public void setRequisitos(String requisitos) {
        this.requisitos = requisitos;
    }

    public String getDocumentosRequeridos() {
        return documentosRequeridos;
    }

    public void setDocumentosRequeridos(String documentosRequeridos) {
        this.documentosRequeridos = documentosRequeridos;
    }

    public String getRestriccionesParticipacion() {
        return restriccionesParticipacion;
    }

    public void setRestriccionesParticipacion(String restriccionesParticipacion) {
        this.restriccionesParticipacion = restriccionesParticipacion;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getCorreoContacto() {
        return correoContacto;
    }

    public void setCorreoContacto(String correoContacto) {
        this.correoContacto = correoContacto;
    }

    public String getTelefonoContacto() {
        return telefonoContacto;
    }

    public void setTelefonoContacto(String telefonoContacto) {
        this.telefonoContacto = telefonoContacto;
    }

    public Integer getAnioEdicion() {
        return anioEdicion;
    }

    public void setAnioEdicion(Integer anioEdicion) {
        this.anioEdicion = anioEdicion;
    }

    public String getEmisor() {
        return emisor;
    }

    public void setEmisor(String emisor) {
        this.emisor = emisor;
    }

    public LocalDate getFechaPublicacion() {
        return fechaPublicacion;
    }

    public void setFechaPublicacion(LocalDate fechaPublicacion) {
        this.fechaPublicacion = fechaPublicacion;
    }

    public LocalDate getFechaAperturaRegistro() {
        return fechaAperturaRegistro;
    }

    public void setFechaAperturaRegistro(LocalDate fechaAperturaRegistro) {
        this.fechaAperturaRegistro = fechaAperturaRegistro;
    }

    public LocalDate getFechaCierreRegistro() {
        return fechaCierreRegistro;
    }

    public void setFechaCierreRegistro(LocalDate fechaCierreRegistro) {
        this.fechaCierreRegistro = fechaCierreRegistro;
    }

    public LocalDate getFechaInicioFase() {
        return fechaInicioFase;
    }

    public void setFechaInicioFase(LocalDate fechaInicioFase) {
        this.fechaInicioFase = fechaInicioFase;
    }

    public LocalDate getFechaCierreFase() {
        return fechaCierreFase;
    }

    public void setFechaCierreFase(LocalDate fechaCierreFase) {
        this.fechaCierreFase = fechaCierreFase;
    }

    public LocalDate getFechaInicioEvaluacion() {
        return fechaInicioEvaluacion;
    }

    public void setFechaInicioEvaluacion(LocalDate fechaInicioEvaluacion) {
        this.fechaInicioEvaluacion = fechaInicioEvaluacion;
    }

    public LocalDate getFechaCierreEvaluacion() {
        return fechaCierreEvaluacion;
    }

    public void setFechaCierreEvaluacion(LocalDate fechaCierreEvaluacion) {
        this.fechaCierreEvaluacion = fechaCierreEvaluacion;
    }

    public LocalDate getFechaPublicacionResultados() {
        return fechaPublicacionResultados;
    }

    public void setFechaPublicacionResultados(LocalDate fechaPublicacionResultados) {
        this.fechaPublicacionResultados = fechaPublicacionResultados;
    }

    public LocalDate getFechaCierreOficial() {
        return fechaCierreOficial;
    }

    public void setFechaCierreOficial(LocalDate fechaCierreOficial) {
        this.fechaCierreOficial = fechaCierreOficial;
    }

    public Integer getMaximoIntegrantes() {
        return maximoIntegrantes;
    }

    public void setMaximoIntegrantes(Integer maximoIntegrantes) {
        this.maximoIntegrantes = maximoIntegrantes;
    }

    public String getAclaracionesModalidad() {
        return aclaracionesModalidad;
    }

    public void setAclaracionesModalidad(String aclaracionesModalidad) {
        this.aclaracionesModalidad = aclaracionesModalidad;
    }

    public Integer getMaximoJueces() {
        return maximoJueces;
    }

    public void setMaximoJueces(Integer maximoJueces) {
        this.maximoJueces = maximoJueces;
    }

    public Long getFaseTipoId() {
        return faseTipoId;
    }

    public void setFaseTipoId(Long faseTipoId) {
        this.faseTipoId = faseTipoId;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }
}
