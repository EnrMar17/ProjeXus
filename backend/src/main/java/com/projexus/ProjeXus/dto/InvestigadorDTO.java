package com.projexus.ProjeXus.dto;

import java.time.LocalDate;

public class InvestigadorDTO {

    private Long usuarioId;
    private String nombres;
    private String correo;
    private String tipoIdentificacion;
    private String claveIdentificacion;
    private String afiliaciones;
    private String institucionAdscripcion;
    private String nivelAcademico;
    private String gradoAcademico;
    private String especialidad;
    private String proyectosDestacados;
    private String documentosRequeridos;
    private boolean estatusValidacion;
    private LocalDate fechaValidacion;

    // Constructor completo
    public InvestigadorDTO(
            Long usuarioId,
            String nombres,
            String correo,
            String tipoIdentificacion,
            String claveIdentificacion,
            String afiliaciones,
            String institucionAdscripcion,
            String nivelAcademico,
            String gradoAcademico,
            String especialidad,
            boolean estatusValidacion,
            LocalDate fechaValidacion) {
        this.usuarioId = usuarioId;
        this.nombres = nombres;
        this.correo = correo;
        this.tipoIdentificacion = tipoIdentificacion;
        this.claveIdentificacion = claveIdentificacion;
        this.afiliaciones = afiliaciones;
        this.institucionAdscripcion = institucionAdscripcion;
        this.nivelAcademico = nivelAcademico;
        this.gradoAcademico = gradoAcademico;
        this.especialidad = especialidad;
        this.estatusValidacion = estatusValidacion;
        this.fechaValidacion = fechaValidacion;
    }

    // Getters y Setters

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public String getNombres() {
        return nombres;
    }

    public void setNombres(String nombres) {
        this.nombres = nombres;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getTipoIdentificacion() {
        return tipoIdentificacion;
    }

    public void setTipoIdentificacion(String tipoIdentificacion) {
        this.tipoIdentificacion = tipoIdentificacion;
    }

    public String getClaveIdentificacion() {
        return claveIdentificacion;
    }

    public void setClaveIdentificacion(String claveIdentificacion) {
        this.claveIdentificacion = claveIdentificacion;
    }

    public String getAfiliaciones() {
        return afiliaciones;
    }

    public void setAfiliaciones(String afiliaciones) {
        this.afiliaciones = afiliaciones;
    }

    public String getInstitucionAdscripcion() {
        return institucionAdscripcion;
    }

    public void setInstitucionAdscripcion(String institucionAdscripcion) {
        this.institucionAdscripcion = institucionAdscripcion;
    }

    public String getNivelAcademico() {
        return nivelAcademico;
    }

    public void setNivelAcademico(String nivelAcademico) {
        this.nivelAcademico = nivelAcademico;
    }

    public String getGradoAcademico() {
        return gradoAcademico;
    }

    public void setGradoAcademico(String gradoAcademico) {
        this.gradoAcademico = gradoAcademico;
    }

    public String getEspecialidad() {
        return especialidad;
    }

    public void setEspecialidad(String especialidad) {
        this.especialidad = especialidad;
    }

    public String getProyectosDestacados() {
        return proyectosDestacados;
    }

    public void setProyectosDestacados(String proyectosDestacados) {
        this.proyectosDestacados = proyectosDestacados;
    }

    public String getDocumentosRequeridos() {
        return documentosRequeridos;
    }

    public void setDocumentosRequeridos(String documentosRequeridos) {
        this.documentosRequeridos = documentosRequeridos;
    }

    public boolean getEstatusValidacion() {
        return estatusValidacion;
    }

    public void setEstatusValidacion(boolean estatusValidacion) {
        this.estatusValidacion = estatusValidacion;
    }

    public LocalDate getFechaValidacion() {
        return fechaValidacion;
    }

    public void setFechaValidacion(LocalDate fechaValidacion) {
        this.fechaValidacion = fechaValidacion;
    }
}
