package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;


@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*") // Solo para desarrollo, restringe en producción
public class DashboardController {

    @Autowired
    private UsuarioRepository usuarioRepository;
    @Autowired
    private ProyectoRepository proyectoRepository;
    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;

    @GetMapping("/usuarios/count")
    public Map<String, Long> totalUsuarios() {
        return Collections.singletonMap("total", usuarioRepository.count());
    }

    @GetMapping("/jueces/count")
    public Map<String, Long> totalJueces() {
        return Collections.singletonMap("total", usuarioRepository.countByRol("juez"));
    }

    @GetMapping("/proyectos/count")
    public Map<String, Long> totalProyectos() {
        return Collections.singletonMap("total", proyectoRepository.count());
    }

    @GetMapping("/convocatorias/count")
    public Map<String, Long> totalConvocatorias() {
        return Collections.singletonMap("total", convocatoriaRepository.count());
    }
}
