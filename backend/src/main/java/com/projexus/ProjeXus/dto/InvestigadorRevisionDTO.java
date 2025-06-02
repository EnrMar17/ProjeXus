package com.projexus.ProjeXus.dto;

import java.util.List;

public class InvestigadorRevisionDTO {
    private Long usuarioId;
    private String nombreCompleto;
    private String correo;
    private String institucionAdscripcion;
    private Boolean estatusValidacion;
    private String fechaValidacion;
    private String especialidad;
    private String nivelAcademico;
    private String claveIdentificacion;
    private List<DocumentoInvestigadorDTO> documentos;

    // Constructor vacío
    public InvestigadorRevisionDTO() {
    }

    // Constructor principal para inicializar todos los campos
    public InvestigadorRevisionDTO(Long usuarioId, String nombreCompleto, String correo,
            String institucionAdscripcion, Boolean estatusValidacion,
            String fechaValidacion,
            List<DocumentoInvestigadorDTO> documentos, String especialidad, String nivelAcademico, String claveIdentificacion) {
        this.usuarioId = usuarioId;
        this.nombreCompleto = nombreCompleto;
        this.correo = correo;
        this.institucionAdscripcion = institucionAdscripcion;
        this.estatusValidacion = estatusValidacion;
        this.fechaValidacion = fechaValidacion;
        this.documentos = documentos;
        this.especialidad = especialidad;
        this.nivelAcademico = nivelAcademico;
        this.claveIdentificacion = claveIdentificacion;
    }

    // Getters y setters
    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public String getNombreCompleto() {
        return nombreCompleto;
    }

    public void setNombreCompleto(String nombreCompleto) {
        this.nombreCompleto = nombreCompleto;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getInstitucionAdscripcion() {
        return institucionAdscripcion;
    }

    public void setInstitucionAdscripcion(String institucionAdscripcion) {
        this.institucionAdscripcion = institucionAdscripcion;
    }

    public Boolean getEstatusValidacion() {
        return estatusValidacion;
    }

    public void setEstatusValidacion(Boolean estatusValidacion) {
        this.estatusValidacion = estatusValidacion;
    }

    public List<DocumentoInvestigadorDTO> getDocumentos() {
        return documentos;
    }

    public void setDocumentos(List<DocumentoInvestigadorDTO> documentos) {
        this.documentos = documentos;
    }

    public String getEspecialidad() {
        return especialidad;
    }

    public void setEspecialidad(String especialidad) {
        this.especialidad = especialidad;
    }

    public String getNivelAcademico() {
        return nivelAcademico;
    }

    public void setNivelAcademico(String nivelAcademico) {
        this.nivelAcademico = nivelAcademico;
    }

    public String getFechaValidacion() {
        return fechaValidacion;
    }

    public void setFechaValidacion(String fechaValidacion) {
        this.fechaValidacion = fechaValidacion;
    }

    public String getClaveIdentificacion() {
        return claveIdentificacion;
    }

    public void setClaveIdentificacion(String claveIdentificacion) {
        this.claveIdentificacion = claveIdentificacion;
    }

}
