package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.EvaluacionDTO;
import com.projexus.ProjeXus.dto.CriterioEvaluacionDTO;
import com.projexus.ProjeXus.model.*;
import com.projexus.ProjeXus.repository.*;

import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.projexus.ProjeXus.dto.CriterioEvaluacionDTO;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/evaluaciones/proyecto")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class EvaluacionProyectoController {
    @Autowired
    private ProyectoRepository proyectoRepo;

    private final EvaluacionProyectoRepository evaluacionRepo;
    private final InvestigadorRepository investigadorRepo;
    private final FaseRepository faseRepo;
    private final InscripcionProyectoRepository inscripcionProyectoRepository;
    private final EvaluacionTotalJuezRepository evaluacionTotalJuezRepository;
    private final ConvocatoriaInvestigadorRepository convocatoriaInvestigadorRepository;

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
            // Guardar la evaluación total del juez en la nueva tabla

        }

        double promedio = evaluacionRepo
                .findByProyectoAndJuezAndFase(proyecto, juez, fase)
                .stream()
                .mapToDouble(EvaluacionProyecto::getPuntaje)
                .sum();

        EvaluacionTotalJuez evaluacionTotal = new EvaluacionTotalJuez();
        evaluacionTotal.setProyectoId(proyecto.getId().longValue()); // ✅ Long
        evaluacionTotal.setJuezId(juez.getUsuarioId());
        evaluacionTotal.setFaseTipoId(proyecto.getFaseTipo().getId());
        evaluacionTotal.setCalificacionTotal(promedio);
        evaluacionTotalJuezRepository.save(evaluacionTotal);
        // Recontar evaluaciones realizadas
        List<EvaluacionTotalJuez> evaluacionesActuales = evaluacionTotalJuezRepository
                .findByProyectoIdAndFaseTipoId(proyecto.getId(), proyecto.getFaseTipo().getId());
        proyecto.setEvaluacionesRealizadas(evaluacionesActuales.size());

        // Guardar promedio en el campo correcto según la fase
        Long faseTipoId = proyecto.getFaseTipo().getId();

        // Obtener todas las evaluaciones totales del proyecto en esa fase
        List<EvaluacionTotalJuez> evaluaciones = evaluacionTotalJuezRepository
                .findByProyectoIdAndFaseTipoId(proyecto.getId(), faseTipoId);

        double sumaFinal = evaluaciones.stream()
                .mapToDouble(EvaluacionTotalJuez::getCalificacionTotal)
                .sum();
        double promedioFinal = sumaFinal / evaluaciones.size();

        // Guardar la suma final en el campo correspondiente
        if (faseTipoId == 1) {
            proyecto.setCalificacionRegional(promedioFinal);
        } else if (faseTipoId == 2) {
            proyecto.setCalificacionEstatal(promedioFinal);
        } else if (faseTipoId == 3) {
            proyecto.setCalificacionNacional(promedioFinal);
        }

        // Guardar comentarios generales si se proporcionan
        if (dto.getComentariosGenerales() != null && !dto.getComentariosGenerales().isBlank()) {
            proyecto.setComentariosGenerales(dto.getComentariosGenerales());
        }

        proyectoRepo.save(proyecto);

        return ResponseEntity.ok("✅ Evaluación guardada exitosamente con promedio");
    }

    @GetMapping("/proyecto/{proyectoId}/fase-tipo/{faseTipoId}")
    public ResponseEntity<?> obtenerEvaluacionesPorProyectoYFaseTipo(
            @PathVariable Long proyectoId,
            @PathVariable Long faseTipoId) {

        Proyecto proyecto = proyectoRepo.findById(proyectoId).orElse(null);

        if (proyecto == null) {
            return ResponseEntity.badRequest().body("❌ Proyecto no encontrado");
        }

        // Obtener todas las evaluaciones del proyecto
        List<EvaluacionProyecto> todas = evaluacionRepo.findByProyecto(proyecto);

        // Filtrar por faseTipo.id
        List<EvaluacionProyecto> filtradas = todas.stream()
                .filter(e -> e.getFase().getFaseTipo().getId().equals(faseTipoId))
                .collect(Collectors.toList());

        if (filtradas.isEmpty()) {
            return ResponseEntity.ok("⚠️ Este proyecto aún no ha sido evaluado en esta fase tipo.");
        }

        // Agrupar por juez para promedio
        Map<Long, List<EvaluacionProyecto>> evaluacionesPorJuez = filtradas.stream()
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

    @GetMapping("/proyecto/{proyectoId}/calificacion-final")
    public ResponseEntity<?> obtenerCalificacionFinalProyecto(@PathVariable Long proyectoId) {
        Proyecto proyecto = proyectoRepo.findById(proyectoId).orElse(null);

        if (proyecto == null) {
            return ResponseEntity.badRequest().body("❌ Proyecto no encontrado");
        }

        Long faseTipoId = proyecto.getFaseTipo().getId();

        List<EvaluacionTotalJuez> evaluaciones = evaluacionTotalJuezRepository
                .findByProyectoIdAndFaseTipoId(proyectoId, faseTipoId);

        if (evaluaciones.isEmpty()) {
            return ResponseEntity.ok("⚠️ Este proyecto aún no tiene evaluaciones totales registradas.");
        }

        double suma = evaluaciones.stream()
                .mapToDouble(EvaluacionTotalJuez::getCalificacionTotal)
                .sum();

        return ResponseEntity.ok(Map.of(
                "proyectoId", proyectoId,
                "faseTipoId", faseTipoId,
                "calificacionTotal", suma,
                "numeroDeJueces", evaluaciones.size()));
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

    @GetMapping("/proyecto/{proyectoId}/evaluacion-completa")
    public ResponseEntity<?> verificarEvaluacionCompleta(@PathVariable Long proyectoId) {
        Proyecto proyecto = proyectoRepo.findById(proyectoId).orElse(null);
        if (proyecto == null) {
            return ResponseEntity.badRequest().body("❌ Proyecto no encontrado");
        }

        Long convocatoriaId = proyecto.getConvocatoria().getId();
        Long faseTipoId = proyecto.getFaseTipo().getId();

        // 1. Obtener cuántos jueces hay inscritos en la convocatoria
        // ✅ Usando la tabla intermedia convocatoria_investigador
        List<ConvocatoriaInvestigador> inscripciones = convocatoriaInvestigadorRepository
                .findAllByConvocatoria(proyecto.getConvocatoria());
        List<Investigador> juecesInscritos = inscripciones.stream()
                .map(ConvocatoriaInvestigador::getInvestigador)
                .toList();

        int totalJuecesEsperados = juecesInscritos.size();

        // 2. Obtener cuántas evaluaciones totales existen para este proyecto en esta
        // fase
        List<EvaluacionTotalJuez> evaluaciones = evaluacionTotalJuezRepository
                .findByProyectoIdAndFaseTipoId(proyectoId, faseTipoId);
        int totalEvaluaciones = evaluaciones.size();

        boolean completo = totalJuecesEsperados > 0 && totalEvaluaciones == totalJuecesEsperados;

        return ResponseEntity.ok(Map.of(
                "proyectoId", proyectoId,
                "faseTipoId", faseTipoId,
                "evaluacionesRealizadas", totalEvaluaciones,
                "juecesEsperados", totalJuecesEsperados,
                "evaluacionCompleta", completo));
    }

    @GetMapping("/evaluacion-total")
    public ResponseEntity<Double> obtenerCalificacionTotal(
            @RequestParam Long proyectoId,
            @RequestParam Long juezId,
            @RequestParam Long faseTipoId) {
        Optional<EvaluacionTotalJuez> evaluacion = evaluacionTotalJuezRepository
                .findByProyectoIdAndJuezIdAndFaseTipoId(proyectoId, juezId, faseTipoId);

        return evaluacion
                .map(e -> ResponseEntity.ok(e.getCalificacionTotal()))
                .orElseGet(() -> ResponseEntity.ok(0.0)); // o un JSON válido como:
                                                          // ResponseEntity.ok(Map.of("calificacion", 0.0))

    }

}
