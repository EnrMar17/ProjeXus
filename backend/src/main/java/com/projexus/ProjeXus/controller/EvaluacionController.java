package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.EvaluacionRequestDTO;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.service.EvaluacionService;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import java.util.List;

@RestController
@RequestMapping("/api/evaluaciones")
@RequiredArgsConstructor
public class EvaluacionController {

    private final EvaluacionService evaluacionService;
    private final UsuarioRepository usuarioRepository;
    private final InvestigadorRepository investigadorRepository;
    private final ProyectoRepository proyectoRepository;

    @PostMapping
    public ResponseEntity<?> registrarEvaluacion(@RequestBody EvaluacionRequestDTO dto, Authentication auth) {
        String correo = auth.getName(); // Email del usuario logueado

        Usuario juez = usuarioRepository.findByCorreo(correo);
        if (juez == null) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        if (!"investigador".equalsIgnoreCase(juez.getRol())) {
            return ResponseEntity.status(403).body("Solo los jueces pueden evaluar proyectos");
        }

        try {
            evaluacionService.registrarEvaluacion(dto, juez);
            return ResponseEntity.ok("Evaluación registrada correctamente");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /*@GetMapping("/asignados")
    public ResponseEntity<?> listarProyectosAsignados(
            @RequestParam Long faseId,
            Authentication auth) {
        String correo = auth.getName();
        Usuario juez = usuarioRepository.findByCorreo(correo);
        if (juez == null || !"investigador".equalsIgnoreCase(juez.getRol())) {
            return ResponseEntity.status(403).body("Acceso no autorizado");
        }

        //Investigador datosJuez = investigadorRepository.findByUsuarioId(juez.getId())
        //        .orElseThrow(() -> new RuntimeException("No se encontró información del juez"));

        /*List<Proyecto> proyectos = proyectoRepository.buscarProyectosAsignables(
                datosJuez.getEspecialidad(),
                juez.getId(),
                faseId);

        return ResponseEntity.ok(proyectos);
    }*/

}
