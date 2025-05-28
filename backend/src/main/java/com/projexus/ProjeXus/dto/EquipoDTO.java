package com.projexus.ProjeXus.dto;

import com.projexus.ProjeXus.model.Equipo;

public class EquipoDTO {
    private Long id;
    private String nombre;
    private int integrantes;
    private String area;
    private String codInvitacion;
    private String fechaCreacion;
    private Long liderId;
    private String liderNombre;
    private String institucionNombre; 
    private int cantidadIntegrantes;

    public EquipoDTO() {
    }

    public EquipoDTO(Equipo equipo) {
        this.id = equipo.getId();
        this.nombre = equipo.getNombre();
        this.integrantes = equipo.getIntegrantes();
        this.area = equipo.getArea();
        this.codInvitacion = equipo.getCodInvitacion();
        this.fechaCreacion = equipo.getFechaCreacion().toString();
        this.liderId = equipo.getLider().getId();
        this.liderNombre = equipo.getLider().getNombres() + " " +
                           equipo.getLider().getApellidoPaterno() + " " +
                           equipo.getLider().getApellidoMaterno();
        this.institucionNombre = equipo.getInstitucion().getNombre(); 
    }

    // Getters y Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public int getIntegrantes() {
        return integrantes;
    }

    public void setIntegrantes(int integrantes) {
        this.integrantes = integrantes;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public String getCodInvitacion() {
        return codInvitacion;
    }

    public void setCodInvitacion(String codInvitacion) {
        this.codInvitacion = codInvitacion;
    }

    public String getFechaCreacion() {
        return fechaCreacion;
    }

    public void setFechaCreacion(String fechaCreacion) {
        this.fechaCreacion = fechaCreacion;
    }

    public Long getLiderId() {
        return liderId;
    }

    public void setLiderId(Long liderId) {
        this.liderId = liderId;
    }

    public String getLiderNombre() {
        return liderNombre;
    }

    public void setLiderNombre(String liderNombre) {
        this.liderNombre = liderNombre;
    }

    public String getInstitucionNombre() {
        return institucionNombre;
    }

    public void setInstitucionNombre(String institucionNombre) {
        this.institucionNombre = institucionNombre;
    }

    public int getCantidadIntegrantes() {
        return cantidadIntegrantes;
    }

    public void setCantidadIntegrantes(int cantidadIntegrantes) {
        this.cantidadIntegrantes = cantidadIntegrantes;
    }
}
