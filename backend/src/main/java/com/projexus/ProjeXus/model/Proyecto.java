package com.projexus.ProjeXus.model;

import jakarta.persistence.*; // u otras según tu configuración
import lombok.Data;

@Entity
@Data
public class Proyecto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String titulo;
    private String categoria;
    private String impacto;
    private String resumen;
    private String palabrasClave;
    private String presupuesto;
    private String institucion;
    private String fechaRegistro;
    private String estado;
    private String correo;
    private String area_conocimiento;
    private String metodologia;
    private String impacto_social;
    @ManyToOne
    @JoinColumn(name = "equipo_id")
    private Equipo equipo;
    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne
    @JoinColumn(name = "fase_id")
    private Fase fase;
    @ManyToOne
    @JoinColumn(name = "convocatoria_id")
    private Convocatoria convocatoria;

}
