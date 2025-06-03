package com.projexus.ProjeXus.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.EvaluacionTotalJuezRepository;
import com.projexus.ProjeXus.repository.InvestigadorRepository;

import java.util.*;

@RestController
@RequestMapping("/api")
public class EstadisticasController {
    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;

    @Autowired
    private EvaluacionTotalJuezRepository evaluacionTotalJuezRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ProyectoRepository proyectoRepository;

    @Autowired
    private InvestigadorRepository investigadorRepository;

    @GetMapping("/evaluaciones/completadas")
    public ResponseEntity<Long> obtenerEvaluacionesCompletadas() {
        Long total = evaluacionTotalJuezRepository.contarEvaluacionesCompletadas();
        return ResponseEntity.ok(total);
    }

    // 1. Usuarios activos (por ejemplo, que hayan iniciado sesión o tengan estado
    // ACTIVO)
    @GetMapping("/usuarios/activos")
    public ResponseEntity<Long> getUsuariosActivos() {
        long total = usuarioRepository.count(); // puedes filtrar por estado si lo tienes
        return ResponseEntity.ok(total);
    }

    // 2. Total de proyectos
    @GetMapping("/proyectos/count")
    public ResponseEntity<Long> getTotalProyectos() {
        long total = proyectoRepository.count();
        return ResponseEntity.ok(total);
    }

    // 3. Total de jueces registrados (asumiendo que son investigadores con rol
    // JUEZ)
    @GetMapping("/investigadores/count")
    public ResponseEntity<Long> getTotalJueces() {
        long total = investigadorRepository.count(); // si usas un campo tipo rol, filtra por JUEZ
        return ResponseEntity.ok(total);
    }

    // 5. Porcentaje de participantes hombres
    @GetMapping("/usuarios/participantes/hombres")
    public ResponseEntity<Long> getPorcentajeHombres() {
        long total = usuarioRepository.countByRol("participante");
        long hombres = usuarioRepository.countByRolAndSexo("participante", "Masculino");
        double porcentaje = (total == 0) ? 0 : (hombres * 100.0 / total);

        return ResponseEntity.ok(hombres);
    }

    // 6. Porcentaje de participantes mujeres

    @GetMapping("/usuarios/participantes/mujeres")
    public ResponseEntity<Long> getPorcentajeMujeres() {
        long total = usuarioRepository.countByRol("participante");
        long mujeres = usuarioRepository.countByRolAndSexo("participante",
                "Femenino");
        double porcentaje = (total == 0) ? 0 : (mujeres * 100.0 / total);
        return ResponseEntity.ok(mujeres);
    }

    // 7. Porcentaje de participantes otros

    @GetMapping("/usuarios/participantes/otro")
    public ResponseEntity<Long> getPorcentajeOtros() {
        long total = usuarioRepository.countByRol("participante");
        long otro = usuarioRepository.countByRolAndSexo("participante",
                "Otro");
        double porcentaje = (total == 0) ? 0 : (otro * 100.0 / total);
        return ResponseEntity.ok(otro);
    }

    // 7. Actividad mensual ficticia (ejemplo simple, puede hacerse real luego)
    @GetMapping("/estadisticas/actividadMensual")
    public ResponseEntity<List<Map<String, Object>>> getActividadMensual() {
        List<Map<String, Object>> actividad = new ArrayList<>();

        String[] meses = { "Enero", "Febrero", "Marzo", "Abril", "Mayo" };
        Random random = new Random();

        for (String mes : meses) {
            Map<String, Object> entrada = new HashMap<>();
            entrada.put("mes", mes);
            entrada.put("actividad", 10 + random.nextInt(90));
            actividad.add(entrada);
        }

        return ResponseEntity.ok(actividad);
    }

    @GetMapping("/convocatorias/cerradas")
    public long contarConvocatoriasCerradas() {
        return convocatoriaRepository.countByEstado("Cerrada");
    }

    @GetMapping("/convocatorias/finalizadas")
    public long contarConvocatoriasFinalizadas() {
        return convocatoriaRepository.countByEstado("Finalizada");
    }

    @GetMapping("/convocatorias/abiertas")
    public long contarConvocatoriasAbiertas() {
        return convocatoriaRepository.countByEstado("Abierta");
    }

}
