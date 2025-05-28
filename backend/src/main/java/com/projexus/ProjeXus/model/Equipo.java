package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
public class Equipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;
    private int integrantes;
    private String area;
    @ManyToOne
    @JoinColumn(name = "lider_id", nullable = false)
    private Usuario lider;
    @ManyToOne
    @JoinColumn(name = "institucion_id", nullable = false)
    private Institucion institucion;
    @Column(nullable = false)
    private boolean activo = true;
    @ManyToOne
    @JoinColumn(name = "convocatoria_id")
    private Convocatoria convocatoria;

    @Column(name = "cod_invitacion")
    private String codInvitacion;
    @ManyToOne
    @JoinColumn(name = "proyecto_id")
    private Proyecto proyecto;
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @OneToMany(mappedBy = "equipo")
    private List<Usuario> usuarios;

    public Equipo() {
        this.codInvitacion = generarCodigoInvitacion();
    }

    private String generarCodigoInvitacion() {
        return java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    public void setFechaCreacion(LocalDateTime fechaCreacion) {
        this.fechaCreacion = fechaCreacion;
    }

    public void setInstitucion(Institucion institucion) {
        this.institucion = institucion;
    }

}
