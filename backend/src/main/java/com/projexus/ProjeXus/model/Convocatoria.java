package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Convocatoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String faseNombre;

    private Long faseTipoId;

    private String nombre;
    private String descripcion;
    private String modalidad; // "individual" o "equipos"
    private String requisitos;
    private String documentosRequeridos;
    private String restriccionesParticipacion;
    private String estado;
    private String correoContacto;
    private String telefonoContacto;
    private Integer anioEdicion;
    private String emisor;
    private LocalDate fechaPublicacion;
    private LocalDate fechaAperturaRegistro;
    private LocalDate fechaCierreRegistro;
    private LocalDate fechaInicioFase;
    private LocalDate fechaCierreFase;
    private LocalDate fechaInicioEvaluacion;
    private LocalDate fechaCierreEvaluacion;
    private LocalDate fechaPublicacionResultados;
    private LocalDate fechaCierreOficial;
    private Integer maximoIntegrantes;
    private String aclaracionesModalidad;
    private boolean permiteEquipos;

    private String archivoPdfUrl;
    private String area; // ← campo nuevo

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    @Column(name = "jueces_registrados")
    private int juecesRegistrados = 0;

    @Column(name = "maximo_jueces")
    private Integer maximoJueces;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rubrica_id")
    private Rubrica rubrica;

    @Column(name = "imagen_url")
    private String imagenUrl;

    // Getter y Setter
    public Integer getMaximoJueces() {
        return maximoJueces;
    }

    public void setMaximoJueces(Integer maximoJueces) {
        this.maximoJueces = maximoJueces;
    }

    public int getJuecesRegistrados() {
        return juecesRegistrados;
    }

    public void setJuecesRegistrados(int juecesRegistrados) {
        this.juecesRegistrados = juecesRegistrados;
    }

    // Getters
    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public String getModalidad() {
        return modalidad;
    }

    public String getRequisitos() {
        return requisitos;
    }

    public String getDocumentosRequeridos() {
        return documentosRequeridos;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getCorreoContacto() {
        return correoContacto;
    }

    public void setCorreoContacto(String correoContacto) {
        this.correoContacto = correoContacto;
    }

    public String getTelefonoContacto() {
        return telefonoContacto;
    }

    public void setTelefonoContacto(String telefonoContacto) {
        this.telefonoContacto = telefonoContacto;
    }

    public Integer getAnioEdicion() {
        return anioEdicion;
    }

    public void setAnioEdicion(Integer anioEdicion) {
        this.anioEdicion = anioEdicion;
    }

    public String getEmisor() {
        return emisor;
    }

    public void setEmisor(String emisor) {
        this.emisor = emisor;
    }

    public String getRestriccionesParticipacion() {
        return restriccionesParticipacion;
    }

    public LocalDate getFechaPublicacion() {
        return fechaPublicacion;
    }

    public LocalDate getFechaAperturaRegistro() {
        return fechaAperturaRegistro;
    }

    public LocalDate getFechaCierreRegistro() {
        return fechaCierreRegistro;
    }

    public LocalDate getFechaInicioFase() {
        return fechaInicioFase;
    }

    public LocalDate getFechaCierreFase() {
        return fechaCierreFase;
    }

    public LocalDate getFechaInicioEvaluacion() {
        return fechaInicioEvaluacion;
    }

    public LocalDate getFechaCierreEvaluacion() {
        return fechaCierreEvaluacion;
    }

    public LocalDate getFechaPublicacionResultados() {
        return fechaPublicacionResultados;
    }

    public LocalDate getFechaCierreOficial() {
        return fechaCierreOficial;
    }

    public String getArchivoPdfUrl() {
        return archivoPdfUrl;
    }

    public Long getFaseTipoId() {
        return faseTipoId;
    }

    public String getFaseNombre() {
        return faseNombre;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public void setModalidad(String modalidad) {
        this.modalidad = modalidad;
    }

    public void setRequisitos(String requisitos) {
        this.requisitos = requisitos;
    }

    public void setDocumentosRequeridos(String documentosRequeridos) {
        this.documentosRequeridos = documentosRequeridos;
    }

    public void setRestriccionesParticipacion(String restriccionesParticipacion) {
        this.restriccionesParticipacion = restriccionesParticipacion;
    }

    public void setFechaPublicacion(LocalDate fechaPublicacion) {
        this.fechaPublicacion = fechaPublicacion;
    }

    public void setFechaAperturaRegistro(LocalDate fechaAperturaRegistro) {
        this.fechaAperturaRegistro = fechaAperturaRegistro;
    }

    public void setFechaCierreRegistro(LocalDate fechaCierreRegistro) {
        this.fechaCierreRegistro = fechaCierreRegistro;
    }

    public void setFechaInicioFase(LocalDate fechaInicioFase) {
        this.fechaInicioFase = fechaInicioFase;
    }

    public void setFechaCierreFase(LocalDate fechaCierreFase) {
        this.fechaCierreFase = fechaCierreFase;
    }

    public void setFechaInicioEvaluacion(LocalDate fechaInicioEvaluacion) {
        this.fechaInicioEvaluacion = fechaInicioEvaluacion;
    }

    public void setFechaCierreEvaluacion(LocalDate fechaCierreEvaluacion) {
        this.fechaCierreEvaluacion = fechaCierreEvaluacion;
    }

    public void setFechaPublicacionResultados(LocalDate fechaPublicacionResultados) {
        this.fechaPublicacionResultados = fechaPublicacionResultados;
    }

    public void setFechaCierreOficial(LocalDate fechaCierreOficial) {
        this.fechaCierreOficial = fechaCierreOficial;
    }

    public void setArchivoPdfUrl(String archivoPdfUrl) {
        this.archivoPdfUrl = archivoPdfUrl;
    }

    public Integer getMaximoIntegrantes() {
        return maximoIntegrantes;
    }

    public void setMaximoIntegrantes(Integer maximoIntegrantes) {
        this.maximoIntegrantes = maximoIntegrantes;
    }

    public String getAclaracionesModalidad() {
        return aclaracionesModalidad;
    }

    public void setAclaracionesModalidad(String aclaracionesModalidad) {
        this.aclaracionesModalidad = aclaracionesModalidad;
    }

    public boolean isPermiteEquipos() {
        return permiteEquipos;
    }

    public void setPermiteEquipos(boolean permiteEquipos) {
        this.permiteEquipos = permiteEquipos;
    }

    public Rubrica getRubrica() {
        return rubrica;
    }

    public void setRubrica(Rubrica rubrica) {
        this.rubrica = rubrica;
    }

    public void setFaseTipoId(Long faseTipoId) {
        this.faseTipoId = faseTipoId;
    }

    public void setFaseNombre(String faseNombre) {
        this.faseNombre = faseNombre;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }
    

}
