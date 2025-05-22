package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Investigador {

    
    @Id
    @Column(name = "usuario_id")
    private Long usuarioId;

    @OneToOne
    @JoinColumn(name = "usuario_id", referencedColumnName = "id")
    private Usuario usuario;
    

    private String tipoIdentificacion;
    private String claveIdentificacion;
    private String afiliaciones;
    private String institucionAdscripcion;
    private String nivelAcademico;
    private String gradoAcademico;
    private String especialidad;
    private String proyectosDestacados;
    private String documentosRequeridos;

    private Boolean estatusValidacion = false;
    private LocalDate fechaValidacion;

    // Getters y Setters

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }
    
    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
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

    public Boolean getEstatusValidacion() {
        return estatusValidacion;
    }

    public void setEstatusValidacion(Boolean estatusValidacion) {
        this.estatusValidacion = estatusValidacion;
    }

    public LocalDate getFechaValidacion() {
        return fechaValidacion;
    }

    public void setFechaValidacion(LocalDate fechaValidacion) {
        this.fechaValidacion = fechaValidacion;
    }
}
