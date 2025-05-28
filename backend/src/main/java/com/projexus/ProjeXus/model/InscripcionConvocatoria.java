package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inscripcion_convocatoria", uniqueConstraints = @UniqueConstraint(columnNames = { "usuario_id",
        "convocatoria_id" }))
public class InscripcionConvocatoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(optional = false)
    @JoinColumn(name = "convocatoria_id", nullable = false)
    private Convocatoria convocatoria;

    @Column(name = "fecha_inscripcion", nullable = false)
    private LocalDateTime fechaInscripcion = LocalDateTime.now();

    @Column(name = "fase")
    private String fase; // o Enum si prefieres

    public String getFase() {
        return fase;
    }

    public InscripcionConvocatoria() {
    }

    public InscripcionConvocatoria(Usuario usuario, Convocatoria convocatoria) {
        this.usuario = usuario;
        this.convocatoria = convocatoria;
        this.fechaInscripcion = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Convocatoria getConvocatoria() {
        return convocatoria;
    }

    public void setConvocatoria(Convocatoria convocatoria) {
        this.convocatoria = convocatoria;
    }

    public LocalDateTime getFechaInscripcion() {
        return fechaInscripcion;
    }

    public void setFechaInscripcion(LocalDateTime fechaInscripcion) {
        this.fechaInscripcion = fechaInscripcion;
    }

    @Override
    public String toString() {
        return "InscripcionConvocatoria{" +
                "id=" + id +
                ", usuario=" + (usuario != null ? usuario.getId() : null) +
                ", convocatoria=" + (convocatoria != null ? convocatoria.getId() : null) +
                ", fechaInscripcion=" + fechaInscripcion +
                '}';
    }
}