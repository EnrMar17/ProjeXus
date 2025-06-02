package com.projexus.ProjeXus.dto;

import com.projexus.ProjeXus.model.Proyecto;

import jakarta.persistence.Column;

public class ProyectoDTO {
    private Integer id;
    private String titulo;
    private String resumen;
    private String categoria;
    private String impacto;
    private Long equipoId;
    private String institucion;
    private String estado;
    private String fechaRegistro;
    @Column(name = "palabras_clave")
    private String palabrasClave;
    private String convocatoria;
    private Long convocatoriaId;
    private String areaConocimiento;
    private String metodologia;
    private String impactoSocial;
    private Double calificacionRegional;
    private Double calificacionEstatal;
    private Double calificacionNacional;
    private String comentariosGenerales;
    private Long faseId;
    private String faseNombre;
    private String lider;
    private int integrantes;
    private String modalidad;

    public ProyectoDTO() {
        // constructor por defecto necesario para instancias vacías
    }

    public ProyectoDTO(Proyecto proyecto) {
        this.id = proyecto.getId();
        this.titulo = proyecto.getTitulo();
        this.resumen = proyecto.getResumen();
        this.categoria = proyecto.getCategoria();
        this.impacto = proyecto.getImpacto();
        this.equipoId = proyecto.getEquipo() != null ? proyecto.getEquipo().getId() : null;
        this.institucion = proyecto.getInstitucion();
        this.estado = proyecto.getEstado();
        this.fechaRegistro = proyecto.getFechaRegistro();
        this.palabrasClave = proyecto.getPalabrasClave();
        this.convocatoria = proyecto.getConvocatoria() != null ? proyecto.getConvocatoria().getNombre() : null;
        this.convocatoriaId = proyecto.getConvocatoria() != null ? proyecto.getConvocatoria().getId() : null;
        this.modalidad = proyecto.getConvocatoria() != null ? proyecto.getConvocatoria().getModalidad() : null;
        this.areaConocimiento = proyecto.getArea_conocimiento();
        this.metodologia = proyecto.getMetodologia();
        this.impactoSocial = proyecto.getImpacto_social();
        this.faseId = proyecto.getFase() != null ? proyecto.getFase().getId() : null;
        this.faseNombre = proyecto.getFase() != null ? proyecto.getFase().getNombre() : null;
        this.calificacionRegional = proyecto.getCalificacionRegional();
        this.calificacionEstatal = proyecto.getCalificacionEstatal();
        this.calificacionNacional = proyecto.getCalificacionNacional();
        this.comentariosGenerales = proyecto.getComentariosGenerales();
    }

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

    public String getResumen() {
        return resumen;
    }

    public void setResumen(String resumen) {
        this.resumen = resumen;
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

    public Long getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(Long equipoId) {
        this.equipoId = equipoId;
    }

    public String getInstitucion() {
        return institucion;
    }

    public void setInstitucion(String institucion) {
        this.institucion = institucion;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(String fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }

    public String getPalabrasClave() {
        return palabrasClave;
    }

    public void setPalabrasClave(String palabrasClave) {
        this.palabrasClave = palabrasClave;
    }

    public String getConvocatoria() {
        return convocatoria;
    }

    public void setConvocatoria(String convocatoria) {
        this.convocatoria = convocatoria;
    }

    public Long getConvocatoriaId() {
        return convocatoriaId;
    }

    public void setConvocatoriaId(Long convocatoriaId) {
        this.convocatoriaId = convocatoriaId;
    }

    public String getAreaConocimiento() {
        return areaConocimiento;
    }

    public void setAreaConocimiento(String areaConocimiento) {
        this.areaConocimiento = areaConocimiento;
    }

    public String getMetodologia() {
        return metodologia;
    }

    public void setMetodologia(String metodologia) {
        this.metodologia = metodologia;
    }

    public String getImpactoSocial() {
        return impactoSocial;
    }

    public void setImpactoSocial(String impactoSocial) {
        this.impactoSocial = impactoSocial;
    }

    public Long getFaseId() {
        return faseId;
    }

    public void setFaseId(Long faseId) {
        this.faseId = faseId;
    }

    public String getFaseNombre() {
        return faseNombre;
    }

    public void setFaseNombre(String faseNombre) {
        this.faseNombre = faseNombre;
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

    public String getLider() {
        return lider;
    }

    public void setLider(String lider) {
        this.lider = lider;
    }

    public int getIntegrantes() {
        return integrantes;
    }

    public void setIntegrantes(int integrantes) {
        this.integrantes = integrantes;
    }

    public String getModalidad() {
        return modalidad;
    }

    public void setModalidad(String modalidad) {
        this.modalidad = modalidad;

    }
}