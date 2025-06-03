package com.projexus.ProjeXus.dto;

public class CrearProyectoDTO {
    private String titulo;
    private String resumen;
    private String categoria;
    private String impacto;
    private String institucion;
    private String estado;
    private String fechaRegistro;
    private String palabrasClave;
    private Long convocatoriaId;
    private String area_conocimiento;
    private String metodologia;
    private String impactoSocial;
    private String presupuesto;
    private String documentoPdfUrl;
    private Long equipoId;
    //private Long faseId;
    private Long faseTipoId;
    private String correo;
    private Integer evaluacionesRealizadas = 0;

    public CrearProyectoDTO() {
    }

    // Getters y Setters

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

    public Long getConvocatoriaId() {
        return convocatoriaId;
    }

    public void setConvocatoriaId(Long convocatoriaId) {
        this.convocatoriaId = convocatoriaId;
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

    public String getImpactoSocial() {
        return impactoSocial;
    }

    public void setImpactoSocial(String impactoSocial) {
        this.impactoSocial = impactoSocial;
    }

    public String getPresupuesto() {
        return presupuesto;
    }

    public void setPresupuesto(String presupuesto) {
        this.presupuesto = presupuesto;
    }

    public String getDocumentoPdfUrl() {
        return documentoPdfUrl;
    }

    public void setDocumentoPdfUrl(String documentoPdfUrl) {
        this.documentoPdfUrl = documentoPdfUrl;
    }

    public Long getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(Long equipoId) {
        this.equipoId = equipoId;
    }

    /*public Long getFaseId() {
        return faseId;
    }

    public void setFaseId(Long faseId) {
        this.faseId = faseId;
    }*/

    public Long getFaseTipoId() {
        return faseTipoId;
    }

    public void setFaseTipoId(Long faseTipoId) {
        this.faseTipoId = faseTipoId;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public Integer getEvaluacionesRealizadas() {
        return evaluacionesRealizadas;
    }

    public void setEvaluacionesRealizadas(Integer evaluacionesRealizadas) {
        this.evaluacionesRealizadas = evaluacionesRealizadas;
    }
}
