package com.projexus.ProjeXus.dto;

public class TransferirLiderDTO {
    private Long equipoId;
    private Long nuevoLiderId;
    private Long actualLiderId; // El usuario que transfiere

    // Constructor vacío
    public TransferirLiderDTO() {
    }

    // Constructor completo
    public TransferirLiderDTO(Long equipoId, Long nuevoLiderId, Long actualLiderId) {
        this.equipoId = equipoId;
        this.nuevoLiderId = nuevoLiderId;
        this.actualLiderId = actualLiderId;
    }

    // Getters y setters
    public Long getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(Long equipoId) {
        this.equipoId = equipoId;
    }

    public Long getNuevoLiderId() {
        return nuevoLiderId;
    }

    public void setNuevoLiderId(Long nuevoLiderId) {
        this.nuevoLiderId = nuevoLiderId;
    }

    public Long getActualLiderId() {
        return actualLiderId;
    }

    public void setActualLiderId(Long actualLiderId) {
        this.actualLiderId = actualLiderId;
    }
}
