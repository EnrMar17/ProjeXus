package com.projexus.ProjeXus.dto;

import java.time.LocalDateTime;

public class InvitacionHistorialDTO {
    private Long equipoId;
    private String nombreEquipo;
    private String status;
    private String rol;
    private LocalDateTime fechaInvitacion;
    private LocalDateTime fechaUnion;

    // Constructor vacío
    public InvitacionHistorialDTO() {}

    // Constructor completo
    public InvitacionHistorialDTO(Long equipoId, String nombreEquipo, String status, String rol, LocalDateTime fechaInvitacion, LocalDateTime fechaUnion) {
        this.equipoId = equipoId;
        this.nombreEquipo = nombreEquipo;
        this.status = status;
        this.rol = rol;
        this.fechaInvitacion = fechaInvitacion;
        this.fechaUnion = fechaUnion;
    }

    // Getters y setters
    public Long getEquipoId() { return equipoId; }
    public void setEquipoId(Long equipoId) { this.equipoId = equipoId; }

    public String getNombreEquipo() { return nombreEquipo; }
    public void setNombreEquipo(String nombreEquipo) { this.nombreEquipo = nombreEquipo; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }

    public LocalDateTime getFechaInvitacion() { return fechaInvitacion; }
    public void setFechaInvitacion(LocalDateTime fechaInvitacion) { this.fechaInvitacion = fechaInvitacion; }

    public LocalDateTime getFechaUnion() { return fechaUnion; }
    public void setFechaUnion(LocalDateTime fechaUnion) { this.fechaUnion = fechaUnion; }
}
