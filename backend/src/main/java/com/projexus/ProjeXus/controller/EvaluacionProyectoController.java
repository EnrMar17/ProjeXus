package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.EvaluacionDTO;
import com.projexus.ProjeXus.dto.CriterioEvaluacionDTO;
import com.projexus.ProjeXus.model.*;
import com.projexus.ProjeXus.repository.*;
import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.projexus.ProjeXus.dto.CriterioEvaluacionDTO;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/evaluaciones/proyecto")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EvaluacionProyectoController {

    private final EvaluacionProyectoRepository evaluacionRepo;
    private final ProyectoRepository proyectoRepo;
    private final InvestigadorRepository investigadorRepo;
    private final FaseRepository faseRepo;
    private final InscripcionProyectoRepository inscripcionProyectoRepository;

    @PostMapping
    public ResponseEntity<?> evaluarProyecto(@RequestBody EvaluacionDTO dto) {
        Proyecto proyecto = proyectoRepo.findById(dto.getProyectoId()).orElse(null);
        Investigador juez = investigadorRepo.findById(dto.getJuezId()).orElse(null);
        Fase fase = faseRepo.findById(dto.getFaseId()).orElse(null);

        if (proyecto == null || juez == null || fase == null) {
            return ResponseEntity.badRequest().body("❌ Datos inválidos en la evaluación");
        }

        // Validar si ya fue evaluado en esta fase por este juez
        List<EvaluacionProyecto> existentes = evaluacionRepo.findByProyectoAndJuezAndFase(proyecto, juez, fase);
        if (!existentes.isEmpty()) {
            return ResponseEntity.badRequest().body("❌ Este juez ya evaluó este proyecto en esta fase");
        }

        // Calcular promedio de puntajes

        // Guardar cada criterio como evaluación individual
        for (CriterioEvaluacionDTO criterio : dto.getCriterios()) {
            EvaluacionProyecto evaluacion = new EvaluacionProyecto();
            evaluacion.setProyecto(proyecto);
            evaluacion.setJuez(juez);
            evaluacion.setFase(fase);
            evaluacion.setCriterio(criterio.getNombre());
            evaluacion.setPuntaje(criterio.getPuntaje());
            evaluacion.setObservaciones(criterio.getObservaciones());
            evaluacionRepo.save(evaluacion);
        }

        double promedio = evaluacionRepo
                .findByProyectoAndJuezAndFase(proyecto, juez, fase)
                .stream()
                .mapToDouble(EvaluacionProyecto::getPuntaje)
                .sum();

        // Guardar promedio en el campo correcto según la fase
        Long faseId = dto.getFaseId();
        if (faseId == 1) {
            proyecto.setCalificacionRegional(promedio);
        } else if (faseId == 2) {
            proyecto.setCalificacionEstatal(promedio);
        } else if (faseId == 3) {
            proyecto.setCalificacionNacional(promedio);
        }

        // Guardar comentarios generales si se proporcionan
        if (dto.getComentariosGenerales() != null && !dto.getComentariosGenerales().isBlank()) {
            proyecto.setComentariosGenerales(dto.getComentariosGenerales());
        }

        proyectoRepo.save(proyecto);

        return ResponseEntity.ok("✅ Evaluación guardada exitosamente con promedio");
    }

    @GetMapping("/proyecto/{proyectoId}/fase/{faseId}")
    public ResponseEntity<?> obtenerEvaluacionesPorProyectoYFase(
            @PathVariable Integer proyectoId,
            @PathVariable Long faseId) {

        Proyecto proyecto = proyectoRepo.findById(proyectoId).orElse(null);
        Fase fase = faseRepo.findById(faseId).orElse(null);

        if (proyecto == null || fase == null) {
            return ResponseEntity.badRequest().body("❌ Proyecto o fase no encontrados");
        }

        List<EvaluacionProyecto> evaluaciones = evaluacionRepo.findByProyectoAndFase(proyecto, fase);

        if (evaluaciones.isEmpty()) {
            return ResponseEntity.ok("⚠️ Este proyecto aún no ha sido evaluado en esta fase.");
        }

        // Agrupar por juez para calcular promedios
        Map<Long, List<EvaluacionProyecto>> evaluacionesPorJuez = evaluaciones.stream()
                .collect(Collectors.groupingBy(e -> e.getJuez().getUsuarioId()));

        List<Map<String, Object>> resultados = new ArrayList<>();

        for (Map.Entry<Long, List<EvaluacionProyecto>> entry : evaluacionesPorJuez.entrySet()) {
            List<EvaluacionProyecto> evals = entry.getValue();
            double promedio = evals.stream()
                    .mapToDouble(EvaluacionProyecto::getPuntaje)
                    .sum();

            Map<String, Object> resultado = new HashMap<>();
            resultado.put("juezId", entry.getKey());
            resultado.put("evaluaciones", evals);
            resultado.put("promedio", promedio);
            resultados.add(resultado);
        }

        return ResponseEntity.ok(resultados);
    }

    @GetMapping("/proyecto/{proyectoId}/evaluaciones")
    public ResponseEntity<?> obtenerEvaluacionesPorProyecto(@PathVariable Integer proyectoId) {
        Proyecto proyecto = proyectoRepo.findById(proyectoId).orElse(null);
        if (proyecto == null) {
            return ResponseEntity.badRequest().body("❌ Proyecto no encontrado");
        }

        List<EvaluacionProyecto> evaluaciones = evaluacionRepo.findByProyecto(proyecto);

        // Agrupar por juez
        Map<Long, Map<String, Object>> resultado = new HashMap<>();

        for (EvaluacionProyecto eval : evaluaciones) {
            Long juezId = eval.getJuez().getUsuarioId();

            resultado.putIfAbsent(juezId, new HashMap<>());

            Map<String, Object> datosJuez = resultado.get(juezId);
            datosJuez.putIfAbsent("juez", eval.getJuez().getUsuario().getId());
            datosJuez.putIfAbsent("evaluaciones", new ArrayList<>());

            List<Map<String, Object>> criterios = (List<Map<String, Object>>) datosJuez.get("evaluaciones");

            Map<String, Object> criterio = new HashMap<>();
            criterio.put("criterio", eval.getCriterio());
            criterio.put("puntaje", eval.getPuntaje());
            criterio.put("observaciones", eval.getObservaciones());

            criterios.add(criterio);
        }

        return ResponseEntity.ok(resultado);
    }

    @GetMapping("/proyecto/{proyectoId}/fase/{faseId}/juez/{juezId}/puntaje-total")
    public ResponseEntity<?> obtenerPuntajeTotal(
            @PathVariable Long proyectoId,
            @PathVariable Long faseId,
            @PathVariable Long juezId) {

        List<EvaluacionProyecto> evaluaciones = evaluacionRepo.findByProyectoIdAndFaseIdAndJuezId(proyectoId, faseId,
                juezId);

        if (evaluaciones.isEmpty()) {
            return ResponseEntity.status(404).body("❌ No se encontraron evaluaciones.");
        }
        double suma = evaluaciones.stream().mapToDouble(EvaluacionProyecto::getPuntaje).sum();

        return ResponseEntity.ok(Map.of("puntajeTotal", suma));
    }

    @GetMapping("/usuario/{usuarioId}/evaluaciones")
    public ResponseEntity<?> obtenerEvaluacionesPorUsuario(@PathVariable Long usuarioId) {
        List<InscripcionProyecto> inscripciones = inscripcionProyectoRepository.findByUsuario_Id(usuarioId);
        if (inscripciones.isEmpty()) {
            return ResponseEntity.ok(List.of()); // No hay proyectos
        }

        List<Map<String, Object>> resultadoFinal = new ArrayList<>();

        for (InscripcionProyecto inscripcion : inscripciones) {
            Proyecto proyecto = inscripcion.getProyecto();
            List<EvaluacionProyecto> evaluaciones = evaluacionRepo.findByProyecto(proyecto);

            if (evaluaciones.isEmpty())
                continue;

            Map<String, Object> proyectoMap = new HashMap<>();
            proyectoMap.put("proyectoId", proyecto.getId());
            proyectoMap.put("titulo", proyecto.getTitulo());

            List<Map<String, Object>> evaluacionesDTO = evaluaciones.stream().map(ev -> {
                Map<String, Object> e = new HashMap<>();
                e.put("id", ev.getId());
                e.put("criterio", ev.getCriterio());
                e.put("puntaje", ev.getPuntaje());
                e.put("observaciones", ev.getObservaciones());
                // e.put("fechaEvaluacion", ev.getFechaEvaluacion());
                Usuario usuarioJuez = ev.getJuez().getUsuario();
                String nombreCompleto = usuarioJuez.getNombres() + " " +
                        usuarioJuez.getApellidoPaterno() + " " +
                        usuarioJuez.getApellidoMaterno();

                e.put("juezId", usuarioJuez.getId());
                e.put("juezNombre", nombreCompleto);
                return e;
            }).collect(Collectors.toList());

            proyectoMap.put("evaluaciones", evaluacionesDTO);

            resultadoFinal.add(proyectoMap);
        }

        return ResponseEntity.ok(resultadoFinal);
    }

}
