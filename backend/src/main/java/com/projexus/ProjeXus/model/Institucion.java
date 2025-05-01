package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Institucion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String nombre;
    private String tipo;
    private String subtipo;
    private String clave_identificacion;
    private String pais;
    private String estado;
    private String municipio;
    private String ciudad;
    private String colonia;
    private String calle;
    private String numero_exterior;
    private String numero_interior;
    private String codigo_postal;
    private String director_nombre;
    private String director_correo;
    private String director_telefono;

    @Column(columnDefinition = "TEXT")
    private String afiliaciones;

    @Column(columnDefinition = "TEXT")
    private String informacion_legal;
}
