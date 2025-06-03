package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.GenericGenerator;

import java.util.UUID;

@Entity
@Table(name = "evaluacion_total_juez")
@Data // Genera automáticamente getters, setters, toString, equals, etc.
public class EvaluacionTotalJuez {
    @Id
    @GeneratedValue(generator = "uuid2")
    @GenericGenerator(name = "uuid2", strategy = "uuid2")
    @Column(columnDefinition = "uuid", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "proyecto_id", nullable = false)
    private Long proyectoId;

    @Column(name = "juez_id", nullable = false)
    private Long juezId;

    @Column(name = "fase_tipo_id", nullable = false)
    private Long faseTipoId;

    @Column(name = "calificacion_total", nullable = false)
    private Double calificacionTotal;
}
