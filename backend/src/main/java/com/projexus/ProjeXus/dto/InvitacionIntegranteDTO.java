package com.projexus.ProjeXus.dto;

public class InvitacionIntegranteDTO {
    private Long equipoId;
    private Long usuarioId; // Usuario a invitar (debe existir)
    private String rol; // Ej: "MIEMBRO"
    private String email; // Opcional, útil si usas correo

    public InvitacionIntegranteDTO() {
    }

    public InvitacionIntegranteDTO(Long equipoId, Long usuarioId, String rol, String email) {
        this.equipoId = equipoId;
        this.usuarioId = usuarioId;
        this.rol = rol;
        this.email = email;
    }

    // Getters y setters
    public Long getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(Long equipoId) {
        this.equipoId = equipoId;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
