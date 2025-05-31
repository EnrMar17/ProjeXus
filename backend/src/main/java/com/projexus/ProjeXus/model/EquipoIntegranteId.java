package com.projexus.ProjeXus.model;

import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class EquipoIntegranteId implements Serializable {

    private Long equipoId;
    private Long usuarioId;

    public EquipoIntegranteId() {
    }

    public EquipoIntegranteId(Long equipoId, Long usuarioId) {
        this.equipoId = equipoId;
        this.usuarioId = usuarioId;
    }

    // Getters y Setters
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

    @Override
    public boolean equals(Object o) {
        if (this == o)
            return true;
        if (!(o instanceof EquipoIntegranteId))
            return false;
        EquipoIntegranteId that = (EquipoIntegranteId) o;
        return Objects.equals(equipoId, that.equipoId) && Objects.equals(usuarioId, that.usuarioId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(equipoId, usuarioId);
    }
}
