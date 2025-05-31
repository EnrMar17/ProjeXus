package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "proyecto_evaluado") // 👈 Aquí es donde lo indicas
public class EvaluacionProyecto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "proyecto_id")
    private Proyecto proyecto;

    @ManyToOne
    @JoinColumn(name = "juez_id")
    private Investigador juez;

    @ManyToOne
    @JoinColumn(name = "fase_id")
    private Fase fase;

   @Column(name = "criterio", nullable = false)
    private String criterio;

    private Double puntaje;

    private String observaciones;

public void setId(Long id) {
    this.id = id;
}

public Proyecto getProyecto() {
    return proyecto;
}

public void setProyecto(Proyecto proyecto) {
    this.proyecto = proyecto;
}

public Investigador getJuez() {
    return juez;
}

public void setJuez(Investigador juez) {
    this.juez = juez;
}

public Fase getFase() {
    return fase;
}

public void setFase(Fase fase) {
    this.fase = fase;
}

public String getCriterio() {
    return criterio;
}

public void setCriterio(String criterio) {
    this.criterio = criterio;
}

public double getPuntaje() {
    return puntaje;
}

public void setPuntaje(double puntaje) {
    this.puntaje = puntaje;
}

public String getObservaciones() {
    return observaciones;
}

public void setObservaciones(String observaciones) {
    this.observaciones = observaciones;
}

}

