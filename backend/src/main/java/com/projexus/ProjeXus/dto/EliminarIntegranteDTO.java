package com.projexus.ProjeXus.dto;

public class EliminarIntegranteDTO {
    private Long equipoId;
    private Long integranteId;
    private Long liderId; // Quien solicita la expulsión

    // Constructor vacío
    public EliminarIntegranteDTO() {
    }

    // Constructor completo
    public EliminarIntegranteDTO(Long equipoId, Long integranteId, Long liderId) {
        this.equipoId = equipoId;
        this.integranteId = integranteId;
        this.liderId = liderId;
    }

    public Long getEquipoId() {
        return equipoId;
    }

    public void setEquipoId(Long equipoId) {
        this.equipoId = equipoId;
    }

    public Long getIntegranteId() {
        return integranteId;
    }

    public void setIntegranteId(Long integranteId) {
        this.integranteId = integranteId;
    }

    public Long getLiderId() {
        return liderId;
    }

    public void setLiderId(Long liderId) {
        this.liderId = liderId;
    }
}
