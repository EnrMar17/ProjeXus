package com.projexus.ProjeXus.model;

import jakarta.persistence.*; // u otras según tu configuración
import lombok.Data;

import java.time.LocalDate;

@Data
@Entity
public class Reconocimiento {
    @Id
    @GeneratedValue
    private Long id;

    private String claveUnica; // ej: PROJEXUS-2025-AB12CD
    private String tipo; // PARTICIPACION, LIDER, FASE, LUGAR
    private LocalDate fechaGeneracion;

    @ManyToOne
    private Usuario usuario;

    @ManyToOne
    private Convocatoria convocatoria;

    private String nombreArchivoPDF;
}
