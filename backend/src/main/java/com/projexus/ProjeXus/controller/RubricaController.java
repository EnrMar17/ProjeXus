package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.RubricaDTO;
import com.projexus.ProjeXus.model.CriterioEvaluacion;
import com.projexus.ProjeXus.model.Rubrica;
import com.projexus.ProjeXus.repository.RubricaRepository;
import com.projexus.ProjeXus.service.RubricaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/rubricas")
@CrossOrigin(origins = "*")
public class RubricaController {

    @Autowired
    private RubricaService rubricaService;
    @Autowired
    private RubricaRepository rubricaRepository;


    @GetMapping
    public ResponseEntity<List<RubricaDTO>> listarRubricas() {
        List<RubricaDTO> rubricas = rubricaService.obtenerTodas();
        return ResponseEntity.ok(rubricas);
    }
    @GetMapping("/{id}")
    public ResponseEntity<Rubrica> obtenerRubricaConCriterios(@PathVariable Long id) {
        Optional<Rubrica> rubrica = rubricaRepository.findById(id);
        return rubrica.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    @PostMapping
    public ResponseEntity<Rubrica> crearRubrica(@RequestBody RubricaDTO dto) {
    Rubrica rubrica = new Rubrica();
    rubrica.setNombre(dto.getNombre());
    rubrica.setDescripcion(dto.getDescripcion());
    rubrica.setPuntajeMaximo(dto.getPuntajeMaximo());
    rubrica.setFechaCreacion(LocalDate.now());

    List<CriterioEvaluacion> criterios = dto.getCriterios().stream().map(c -> {
        CriterioEvaluacion ce = new CriterioEvaluacion();
        ce.setNombre(c.getNombre()); // ← CAMBIO AQUÍ
        ce.setDescripcion(c.getDescripcion());
        ce.setPuntajeMaximo(c.getPuntajeMaximo());
        ce.setRubrica(rubrica);
        return ce;
    }).toList();

    rubrica.setCriterios(criterios);

    Rubrica guardada = rubricaRepository.save(rubrica);
    return ResponseEntity.ok(guardada);
}

@PutMapping("/{id}")
public ResponseEntity<?> actualizarRubrica(@PathVariable Long id, @RequestBody RubricaDTO dto) {
    Optional<Rubrica> existente = rubricaRepository.findById(id);
    if (existente.isEmpty()) {
        return ResponseEntity.notFound().build();
    }

    Rubrica rubrica = existente.get();
    rubrica.setNombre(dto.getNombre());
    rubrica.setDescripcion(dto.getDescripcion());
    rubrica.setPuntajeMaximo(dto.getPuntajeMaximo());

    // Limpiar criterios antiguos
    rubrica.getCriterios().clear();

    // Crear y asignar nuevos criterios
    List<CriterioEvaluacion> nuevosCriterios = dto.getCriterios().stream().map(c -> {
        CriterioEvaluacion ce = new CriterioEvaluacion();
        ce.setNombre(c.getNombre());
        ce.setDescripcion(c.getDescripcion());
        ce.setPuntajeMaximo(c.getPuntajeMaximo());
        ce.setRubrica(rubrica);
        return ce;
    }).toList();

    rubrica.getCriterios().addAll(nuevosCriterios);

    rubricaRepository.save(rubrica);
    return ResponseEntity.ok("✅ Rúbrica actualizada correctamente");
}

    @GetMapping("/criterios/{rubricaId}")
    public ResponseEntity<List<CriterioEvaluacion>> obtenerCriteriosPorRubrica(@PathVariable Long rubricaId) {
        Optional<Rubrica> rubricaOpt = rubricaRepository.findById(rubricaId);
        if (rubricaOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Rubrica rubrica = rubricaOpt.get();
        return ResponseEntity.ok(rubrica.getCriterios());
    }

}

