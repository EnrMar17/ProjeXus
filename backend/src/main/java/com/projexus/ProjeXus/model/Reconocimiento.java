package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Reconocimiento {

    @Id
    @GeneratedValue
    private Long id;

    private String claveUnica; // ej: PROJEXUS-2025-AB12CD
    private String tipo; // PARTICIPACION, LIDER, FASE, LUGAR
    private LocalDate fechaGeneracion;

    private String nombreArchivoPDF;

    private String texto; // 👈 Agrega esto si vas a usar .texto("...")

    @ManyToOne
    private Usuario usuario;

    @ManyToOne
    private Convocatoria convocatoria;
}
