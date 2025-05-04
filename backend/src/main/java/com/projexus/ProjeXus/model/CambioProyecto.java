// CambioProyecto.java
package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class CambioProyecto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String campoModificado;
    private String valorAnterior;
    private String valorNuevo;
    private LocalDateTime fechaCambio;

    @ManyToOne
    private Proyecto proyecto;
}
