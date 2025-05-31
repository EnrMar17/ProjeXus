package com.projexus.ProjeXus.dto;

public class IntegranteDTO {
    private Long id;
    private String nombre;
    private String email;
    private String rol;
    private String imagenUrl;

    public IntegranteDTO() {
    }

    public IntegranteDTO(Long id, String nombre, String email, String rol, String imagenUrl) {
        this.id = id;
        this.nombre = nombre;
        this.email = email;
        this.rol = rol;
        this.imagenUrl = imagenUrl;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }
}
