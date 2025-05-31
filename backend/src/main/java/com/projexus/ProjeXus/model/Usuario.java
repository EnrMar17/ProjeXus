package com.projexus.ProjeXus.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombres;
    private String apellidoPaterno;
    private String apellidoMaterno;
    private String correo;
    private String rol;
    private String contrasena;
    private String curp;
    private String sexo;

    @Column(name = "fecha_nacimiento")
    private LocalDate fechaNacimiento;
    private String direccion;
    private String pais;
    private String estado;
    private String ciudad;
    private String codigoPostal;
    private String telefono;
    private String cargo;

    @Column(name = "institucion_id")
    private Long institucionId;

    @Column(name = "imagen_url")
    private String imagenUrl;

    @Column(name = "verificado")
    private boolean verificado = false;

    @Column(name = "token_verificacion")
    private String tokenVerificacion;

    @Column(name = "expiracion_token")
    private LocalDateTime expiracionToken;

    @Column(name = "verificacion_2fa_activada")
    private boolean verificacion2FAActivada = false;

    @Column(name = "token_recuperacion")
    private String tokenRecuperacion;

    @Column(name = "expiracion_token_recuperacion")
    private LocalDateTime expiracionTokenRecuperacion;

    // NUEVO: Relación equipos liderados por este usuario
    @OneToMany(mappedBy = "lider", fetch = FetchType.LAZY)
    private Set<Equipo> equiposLiderados = new HashSet<>();

    // NUEVO: Relación equipos donde participa como integrante
    @OneToMany(mappedBy = "usuario", fetch = FetchType.LAZY)
    private Set<EquipoIntegrante> equiposComoIntegrante = new HashSet<>();

    // --- GETTERS Y SETTERS ---
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNombres() {
        return nombres;
    }

    public void setNombres(String nombres) {
        this.nombres = nombres;
    }

    public String getApellidoPaterno() {
        return apellidoPaterno;
    }

    public void setApellidoPaterno(String apellidoPaterno) {
        this.apellidoPaterno = apellidoPaterno;
    }

    public String getApellidoMaterno() {
        return apellidoMaterno;
    }

    public void setApellidoMaterno(String apellidoMaterno) {
        this.apellidoMaterno = apellidoMaterno;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public String getContrasena() {
        return contrasena;
    }

    public void setContrasena(String contrasena) {
        this.contrasena = contrasena;
    }

    public String getCurp() {
        return curp;
    }

    public void setCurp(String curp) {
        this.curp = curp;
    }

    public String getSexo() {
        return sexo;
    }

    public void setSexo(String sexo) {
        this.sexo = sexo;
    }

    public LocalDate getFechaNacimiento() {
        return fechaNacimiento;
    }

    public void setFechaNacimiento(LocalDate fechaNacimiento) {
        this.fechaNacimiento = fechaNacimiento;
    }

    public String getDireccion() {
        return direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public String getPais() {
        return pais;
    }

    public void setPais(String pais) {
        this.pais = pais;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getCiudad() {
        return ciudad;
    }

    public void setCiudad(String ciudad) {
        this.ciudad = ciudad;
    }

    public String getCodigoPostal() {
        return codigoPostal;
    }

    public void setCodigoPostal(String codigoPostal) {
        this.codigoPostal = codigoPostal;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getCargo() {
        return cargo;
    }

    public void setCargo(String cargo) {
        this.cargo = cargo;
    }

    public Long getInstitucionId() {
        return institucionId;
    }

    public void setInstitucionId(Long institucionId) {
        this.institucionId = institucionId;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }

    public boolean isVerificado() {
        return verificado;
    }

    public void setVerificado(boolean verificado) {
        this.verificado = verificado;
    }

    public String getTokenVerificacion() {
        return tokenVerificacion;
    }

    public void setTokenVerificacion(String tokenVerificacion) {
        this.tokenVerificacion = tokenVerificacion;
    }

    public LocalDateTime getExpiracionToken() {
        return expiracionToken;
    }

    public void setExpiracionToken(LocalDateTime expiracionToken) {
        this.expiracionToken = expiracionToken;
    }

    public boolean isVerificacion2FAActivada() {
        return verificacion2FAActivada;
    }

    public void setVerificacion2FAActivada(boolean verificacion2FAActivada) {
        this.verificacion2FAActivada = verificacion2FAActivada;
    }

    public String getTokenRecuperacion() {
        return tokenRecuperacion;
    }

    public void setTokenRecuperacion(String tokenRecuperacion) {
        this.tokenRecuperacion = tokenRecuperacion;
    }

    public LocalDateTime getExpiracionTokenRecuperacion() {
        return expiracionTokenRecuperacion;
    }

    public void setExpiracionTokenRecuperacion(LocalDateTime expiracionTokenRecuperacion) {
        this.expiracionTokenRecuperacion = expiracionTokenRecuperacion;
    }

    public Set<Equipo> getEquiposLiderados() {
        return equiposLiderados;
    }

    public void setEquiposLiderados(Set<Equipo> equiposLiderados) {
        this.equiposLiderados = equiposLiderados;
    }

    public Set<EquipoIntegrante> getEquiposComoIntegrante() {
        return equiposComoIntegrante;
    }

    public void setEquiposComoIntegrante(Set<EquipoIntegrante> equiposComoIntegrante) {
        this.equiposComoIntegrante = equiposComoIntegrante;
    }
}
