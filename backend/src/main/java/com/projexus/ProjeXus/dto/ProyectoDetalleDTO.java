package com.projexus.ProjeXus.dto;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.FaseTipo;
import com.projexus.ProjeXus.model.Proyecto;

public class ProyectoDetalleDTO {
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
    private String areaConocimiento;
    private String metodologia;
    private String impactoSocial;
    private Equipo equipo;
    private String documentos; // URL del PDF
    private FaseTipo faseTipo;
    private Convocatoria convocatoria;
    private Double calificacionRegional;
    private Double calificacionEstatal;
    private Double calificacionNacional;
    private String comentariosGenerales;
    private Integer evaluacionesRealizadas;

    // Constructor vacío
    public ProyectoDetalleDTO() {
    }

    // Constructor usando entidad Proyecto
    public ProyectoDetalleDTO(Proyecto proyecto) {
        this.id = proyecto.getId();
        this.titulo = proyecto.getTitulo();
        this.categoria = proyecto.getCategoria();
        this.impacto = proyecto.getImpacto();
        this.resumen = proyecto.getResumen();
        this.palabrasClave = proyecto.getPalabrasClave();
        this.presupuesto = proyecto.getPresupuesto();
        this.institucion = proyecto.getInstitucion();
        this.fechaRegistro = proyecto.getFechaRegistro();
        this.estado = proyecto.getEstado();
        this.correo = proyecto.getCorreo();
        this.areaConocimiento = proyecto.getArea_conocimiento();
        this.metodologia = proyecto.getMetodologia();
        this.impactoSocial = proyecto.getImpacto_social();
        this.equipo = proyecto.getEquipo();
        this.documentos = proyecto.getDocumentos();
        this.faseTipo = proyecto.getFaseTipo();
        this.convocatoria = proyecto.getConvocatoria();
        this.calificacionRegional = proyecto.getCalificacionRegional();
        this.calificacionEstatal = proyecto.getCalificacionEstatal();
        this.calificacionNacional = proyecto.getCalificacionNacional();
        this.comentariosGenerales = proyecto.getComentariosGenerales();
        this.evaluacionesRealizadas = proyecto.getEvaluacionesRealizadas();
    }

    // Getters y Setters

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

    public Equipo getEquipo() {
        return equipo;
    }

    public void setEquipo(Equipo equipo) {
        this.equipo = equipo;
    }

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
