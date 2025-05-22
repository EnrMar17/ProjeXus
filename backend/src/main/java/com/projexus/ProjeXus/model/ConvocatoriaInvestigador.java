package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.sql.Timestamp;

@Entity
@Table(name = "convocatoria_investigador", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"convocatoria_id", "investigador_usuario_id"})
})
public class ConvocatoriaInvestigador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "convocatoria_id", nullable = false)
    private Convocatoria convocatoria;

    @ManyToOne
    @JoinColumn(name = "investigador_usuario_id", nullable = false)
    private Investigador investigador;

    @Column(name = "fecha_registro", updatable = false)
    private Timestamp fechaRegistro = new Timestamp(System.currentTimeMillis());

    // Getters y Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Convocatoria getConvocatoria() {
        return convocatoria;
    }

    public void setConvocatoria(Convocatoria convocatoria) {
        this.convocatoria = convocatoria;
    }

    public Investigador getInvestigador() {
        return investigador;
    }

    public void setInvestigador(Investigador investigador) {
        this.investigador = investigador;
    }

    public Timestamp getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(Timestamp fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }
}
