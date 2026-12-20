package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.Institucion;
import com.projexus.ProjeXus.service.InstitucionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/instituciones")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class InstitucionController {

    private final InstitucionService institucionService;

    @GetMapping
    public ResponseEntity<List<Institucion>> obtenerInstituciones() {
        return ResponseEntity.ok(institucionService.obtenerTodas());
    }

    /** Lista liviana (id y nombre) para los selectores; es pública porque el registro la necesita. */
    @GetMapping("/resumen")
    public ResponseEntity<List<com.projexus.ProjeXus.dto.InstitucionResumenDTO>> obtenerResumen() {
        return ResponseEntity.ok(institucionService.obtenerResumen());
    }

    @PostMapping
    public ResponseEntity<Institucion> crearInstitucion(@RequestBody Institucion institucion) {
        return ResponseEntity.ok(institucionService.guardar(institucion));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Institucion> actualizarInstitucion(
            @PathVariable Integer id,
            @RequestBody Institucion institucion) {
        institucion.setId(id);
        return ResponseEntity.ok(institucionService.guardar(institucion));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarInstitucion(@PathVariable Integer id) {
        institucionService.eliminar(id);
        return ResponseEntity.ok("Institución eliminada");
    }
}
