package com.projexus.ProjeXus.dto;

public class CrearEquipoProyectoDTO {
    private Integer proyectoId; // Puede ser null si el equipo es "suelto"
    private String nombreEquipo;
    private Long usuarioId; // ID del líder (usuario que crea el equipo)
    private Integer institucionId;
    private String area;
    private Long convocatoriaId; // Opcional: para dejar la relación explícita si la manejas aquí

    // Constructor vacío
    public CrearEquipoProyectoDTO() {
    }

    // Constructor completo
    public CrearEquipoProyectoDTO(Integer proyectoId, String nombreEquipo, Long usuarioId, Integer institucionId,
            String area, Long convocatoriaId) {
        this.proyectoId = proyectoId;
        this.nombreEquipo = nombreEquipo;
        this.usuarioId = usuarioId;
        this.institucionId = institucionId;
        this.area = area;
        this.convocatoriaId = convocatoriaId;
    }

    // Getters y setters
    public Integer getProyectoId() {
        return proyectoId;
    }

    public void setProyectoId(Integer proyectoId) {
        this.proyectoId = proyectoId;
    }

    public String getNombreEquipo() {
        return nombreEquipo;
    }

    public void setNombreEquipo(String nombreEquipo) {
        this.nombreEquipo = nombreEquipo;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public Integer getInstitucionId() {
        return institucionId;
    }

    public void setInstitucionId(Integer institucionId) {
        this.institucionId = institucionId;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public Long getConvocatoriaId() {
        return convocatoriaId;
    }

    public void setConvocatoriaId(Long convocatoriaId) {
        this.convocatoriaId = convocatoriaId;
    }
}
