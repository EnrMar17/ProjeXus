package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.ActividadReciente;
import com.projexus.ProjeXus.service.ActividadRecienteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/actividad")
public class ActividadRecienteController {

    @Autowired
    private ActividadRecienteService actividadRecienteService;

    // Endpoint para obtener las últimas actividades
    @GetMapping("/recientes")
    public List<ActividadReciente> ultimasActividades(@RequestParam(defaultValue = "10") int limite) {
        return actividadRecienteService.getUltimasActividades(limite);
    }
}