package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearConvocatoriaDTO;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.service.ConvocatoriaService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/convocatorias")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ConvocatoriaController {

    private final ConvocatoriaService convocatoriaService;

    @PostMapping
    public ResponseEntity<?> crearConvocatoria(
            @RequestPart("datos") CrearConvocatoriaDTO dto,
            @RequestPart("archivo") MultipartFile archivo) {
        try {
            convocatoriaService.crearConvocatoria(dto, archivo);
            return ResponseEntity.ok("✅ Convocatoria creada exitosamente");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("❌ Error: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<Convocatoria>> listarConvocatorias() {
        return ResponseEntity.ok(convocatoriaService.obtenerTodas());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarConvocatoria(@PathVariable Long id) {
        boolean eliminada = convocatoriaService.eliminarPorId(id);
        if (!eliminada) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("❌ Convocatoria no encontrada");
        }
        return ResponseEntity.ok("🗑️ Convocatoria eliminada");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarConvocatoria(
            @PathVariable Long id,
            @RequestPart("datos") CrearConvocatoriaDTO dto,
            @RequestPart(value = "archivo", required = false) MultipartFile archivo) {
        try {
            convocatoriaService.actualizarConvocatoria(id, dto, archivo);
            return ResponseEntity.ok("✅ Convocatoria actualizada");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("❌ Error: " + e.getMessage());
        }
    }
}
