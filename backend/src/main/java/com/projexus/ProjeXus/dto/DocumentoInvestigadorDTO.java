package com.projexus.ProjeXus.dto;

public class DocumentoInvestigadorDTO {
    private Long id;
    private String tipo; // Ejemplo: "Identificación", "CV", etc.
    private String nombreOriginal; // Nombre original del archivo
    private String url; // URL pública para ver o descargar el archivo
    private String categoria; // Si lo manejas, por ejemplo: "Obligatorio", "Adicional"
    private String fechaSubida; // Opcional, para mostrar cuándo se subió el archivo

    // Constructor vacío
    public DocumentoInvestigadorDTO() {
    }

    // Constructor principal para inicializar todos los campos
    public DocumentoInvestigadorDTO(Long id, String tipo, String nombreOriginal, String url, String categoria,
            String fechaSubida) {
        this.id = id;
        this.tipo = tipo;
        this.nombreOriginal = nombreOriginal;
        this.url = url;
        this.categoria = categoria;
        this.fechaSubida = fechaSubida;
    }

    // Getters y setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public String getNombreOriginal() {
        return nombreOriginal;
    }

    public void setNombreOriginal(String nombreOriginal) {
        this.nombreOriginal = nombreOriginal;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public String getFechaSubida() {
        return fechaSubida;
    }

    public void setFechaSubida(String fechaSubida) {
        this.fechaSubida = fechaSubida;
    }
}
