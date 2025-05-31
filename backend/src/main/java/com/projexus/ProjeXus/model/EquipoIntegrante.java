package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "equipo_integrante")
public class EquipoIntegrante implements Serializable {

    @EmbeddedId
    private EquipoIntegranteId id = new EquipoIntegranteId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("equipoId")
    @JoinColumn(name = "equipo_id", nullable = false)
    private Equipo equipo;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("usuarioId")
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private String rol = "MIEMBRO"; // o puedes usar un Enum

    @Column(nullable = false)
    private String status = "ACTIVO"; // o puedes usar un Enum

    @Column(name = "fecha_invitacion")
    private LocalDateTime fechaInvitacion = LocalDateTime.now();

    @Column(name = "fecha_union")
    private LocalDateTime fechaUnion;

    // ==== CONSTRUCTORES ====
    public EquipoIntegrante() {
    }

    public EquipoIntegrante(Equipo equipo, Usuario usuario) {
        this.equipo = equipo;
        this.usuario = usuario;
        this.id = new EquipoIntegranteId(equipo.getId(), usuario.getId());
        this.rol = "MIEMBRO";
        this.status = "ACTIVO";
        this.fechaInvitacion = LocalDateTime.now();
    }

    // ==== GETTERS Y SETTERS ====
    public EquipoIntegranteId getId() {
        return id;
    }

    public void setId(EquipoIntegranteId id) {
        this.id = id;
    }

    public Equipo getEquipo() {
        return equipo;
    }

    public void setEquipo(Equipo equipo) {
        this.equipo = equipo;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getFechaInvitacion() {
        return fechaInvitacion;
    }

    public void setFechaInvitacion(LocalDateTime fechaInvitacion) {
        this.fechaInvitacion = fechaInvitacion;
    }

    public LocalDateTime getFechaUnion() {
        return fechaUnion;
    }

    public void setFechaUnion(LocalDateTime fechaUnion) {
        this.fechaUnion = fechaUnion;
    }
}
