package com.projexus.ProjeXus.dto;

import java.time.LocalDate;


public class EventoProximoDTO {
    private String tipoEvento;
    private String nombreConvocatoria;
    private LocalDate fecha;

    public EventoProximoDTO(String tipoEvento, String nombreConvocatoria, LocalDate fecha) {
        this.tipoEvento = tipoEvento;
        this.nombreConvocatoria = nombreConvocatoria;
        this.fecha = fecha;
    }
    // Getters y setters
    public String getTipoEvento() {
        return tipoEvento;
    }

    public void setTipoEvento(String tipoEvento) {
        this.tipoEvento = tipoEvento;
    }
    public String getNombreConvocatoria() {
        return nombreConvocatoria;
    }
    public void setNombreConvocatoria(String nombreConvocatoria) {
        this.nombreConvocatoria = nombreConvocatoria;
    }
    public LocalDate getFecha() {
        return fecha;
    }
    public void setFecha(LocalDate fecha) {
        this.fecha = fecha;
    }
}
