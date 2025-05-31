package com.projexus.ProjeXus.dto;

import java.util.List;

public class EvaluacionDTO {
    private Integer proyectoId;
    private Long juezId;
    private Long faseId;
    private String comentariosGenerales;
    private List<CriterioEvaluacionDTO> criterios;
    

    public Integer getProyectoId() {
        return proyectoId;
    }

    public void setProyectoId(Integer proyectoId) {
        this.proyectoId = proyectoId;
    }

    public Long getJuezId() {
        return juezId;
    }

    public void setJuezId(Long juezId) {
        this.juezId = juezId;
    }

    public Long getFaseId() {
        return faseId;
    }

    public void setFaseId(Long faseId) {
        this.faseId = faseId;
    }

    public String getComentariosGenerales() {
        return comentariosGenerales;
    }

    public void setComentariosGenerales(String comentariosGenerales) {
        this.comentariosGenerales = comentariosGenerales;
    }

    public List<CriterioEvaluacionDTO> getCriterios() {
        return criterios;
    }

    public void setCriterios(List<CriterioEvaluacionDTO> criterios) {
        this.criterios = criterios;
    }
}
