package com.projexus.ProjeXus.dto;

public class ValidarInvestigadorDTO {
    private Long usuarioId;
    private Boolean aprobado; // true = aceptar, false = rechazar
    private String motivoRechazo; // solo se usa cuando es rechazado

    // Constructor vacío
    public ValidarInvestigadorDTO() {
    }

    // Constructor con todos los campos
    public ValidarInvestigadorDTO(Long usuarioId, Boolean aprobado, String motivoRechazo) {
        this.usuarioId = usuarioId;
        this.aprobado = aprobado;
        this.motivoRechazo = motivoRechazo;
    }

    // Getters y setters
    public Long getUsuarioId() {
        return usuarioId;
    }

    public void setUsuarioId(Long usuarioId) {
        this.usuarioId = usuarioId;
    }

    public Boolean getAprobado() {
        return aprobado;
    }

    public void setAprobado(Boolean aprobado) {
        this.aprobado = aprobado;
    }

    public String getMotivoRechazo() {
        return motivoRechazo;
    }

    public void setMotivoRechazo(String motivoRechazo) {
        this.motivoRechazo = motivoRechazo;
    }
}
