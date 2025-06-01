package com.projexus.ProjeXus.dto;

import com.projexus.ProjeXus.model.Proyecto;

public class ProyectoSimpleDTO {
    private Integer id;
    private String titulo;
    private String categoria;
    private String impacto;
    private String resumen;
    private String palabrasClave;
    private String presupuesto;
    private String institucion; // Este es String
    private String fechaRegistro;
    private String estado;
    private String convocatoriaNombre;

    // Constructor que recibe un Proyecto y saca los datos importantes
    public ProyectoSimpleDTO(Proyecto proyecto) {
        this.id = proyecto.getId();
        this.titulo = proyecto.getTitulo();
        this.categoria = proyecto.getCategoria();
        this.impacto = proyecto.getImpacto();
        this.resumen = proyecto.getResumen();
        this.palabrasClave = proyecto.getPalabrasClave();
        this.presupuesto = proyecto.getPresupuesto();
        this.institucion = proyecto.getInstitucion(); // Si tienes un campo String para institución, así queda
        this.fechaRegistro = proyecto.getFechaRegistro();
        this.estado = proyecto.getEstado();
        this.convocatoriaNombre = proyecto.getConvocatoria() != null
                ? proyecto.getConvocatoria().getNombre()
                : "Sin convocatoria";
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

    public String getConvocatoriaNombre() {
        return convocatoriaNombre;
    }

    public void setConvocatoriaNombre(String convocatoriaNombre) {
        this.convocatoriaNombre = convocatoriaNombre;
    }
}
