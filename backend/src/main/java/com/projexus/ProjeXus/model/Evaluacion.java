package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Evaluacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Juez que evalúa
    @ManyToOne
    @JoinColumn(name = "investigador_id", nullable = false)
    private Usuario investigador;

    // Proyecto evaluado
    @ManyToOne
    @JoinColumn(name = "proyecto_id", nullable = false)
    private Proyecto proyecto;

    // Rúbrica aplicada
    @ManyToOne
    @JoinColumn(name = "rubrica_id", nullable = false)
    private Rubrica rubrica;

    // Fase en que se hizo la evaluación
    @ManyToOne
    @JoinColumn(name = "fase_id", nullable = false)
    private Fase fase;

    private Double puntajeTotal;

    private String comentario;

    private LocalDate fechaEvaluacion;

    
}
