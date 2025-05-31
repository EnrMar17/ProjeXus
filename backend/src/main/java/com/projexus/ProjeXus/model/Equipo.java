package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "equipo")
public class Equipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Column(nullable = false)
    private String area;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lider_id", nullable = false)
    private Usuario lider;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "institucion_id", nullable = false)
    private Institucion institucion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "convocatoria_id", nullable = false)
    private Convocatoria convocatoria;

    @Column(name = "cod_invitacion", length = 10, unique = true)
    private String codInvitacion;

    @OneToOne(mappedBy = "equipo", fetch = FetchType.LAZY)
    @ManyToOne
    @JoinColumn(name = "proyecto_id")
    private Proyecto proyecto;

    // Relación: Un equipo tiene muchos integrantes (pero los integrantes se guardan
    // en equipo_integrante)
    @OneToMany(mappedBy = "equipo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<EquipoIntegrante> integrantes = new HashSet<>();

    @Column(nullable = false)
    private boolean activo = true;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    public Equipo() {
        this.codInvitacion = generarCodigoInvitacion();
    }

    private String generarCodigoInvitacion() {
        return java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    // Métodos de negocio
    public boolean agregarIntegrante(Usuario usuario, int maxIntegrantes) {
        if (this.integrantes.size() >= maxIntegrantes)
            return false;
        for (EquipoIntegrante ei : integrantes) {
            if (ei.getUsuario().equals(usuario))
                return false; // ya es integrante
        }
        EquipoIntegrante nuevo = new EquipoIntegrante(this, usuario);
        return this.integrantes.add(nuevo);
    }

    public boolean quitarIntegrante(Usuario usuario) {
        if (usuario.equals(lider))
            return false; // El líder no puede ser removido
        return integrantes.removeIf(ei -> ei.getUsuario().equals(usuario));
    }

    // Getters y setters

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public Usuario getLider() {
        return lider;
    }

    public void setLider(Usuario lider) {
        this.lider = lider;
    }

    public Institucion getInstitucion() {
        return institucion;
    }

    public void setInstitucion(Institucion institucion) {
        this.institucion = institucion;
    }

    public Convocatoria getConvocatoria() {
        return convocatoria;
    }

    public void setConvocatoria(Convocatoria convocatoria) {
        this.convocatoria = convocatoria;
    }

    public String getCodInvitacion() {
        return codInvitacion;
    }

    public void setCodInvitacion(String codInvitacion) {
        this.codInvitacion = codInvitacion;
    }

    public Proyecto getProyecto() {
        return proyecto;
    }

    public void setProyecto(Proyecto proyecto) {
        this.proyecto = proyecto;
    }

    public Set<EquipoIntegrante> getIntegrantes() {
        return integrantes;
    }

    public void setIntegrantes(Set<EquipoIntegrante> integrantes) {
        this.integrantes = integrantes;
    }

    public boolean isActivo() {
        return activo;
    }

    public void setActivo(boolean activo) {
        this.activo = activo;
    }

    public LocalDateTime getFechaCreacion() {
        return fechaCreacion;
    }

    public void setFechaCreacion(LocalDateTime fechaCreacion) {
        this.fechaCreacion = fechaCreacion;
    }
}
