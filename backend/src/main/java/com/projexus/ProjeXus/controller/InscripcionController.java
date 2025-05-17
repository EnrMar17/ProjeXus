package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.service.InscripcionService;
import com.projexus.ProjeXus.service.ProyectoService;
import com.projexus.ProjeXus.util.JwtUtil;
import com.projexus.ProjeXus.model.Proyecto;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inscripciones")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class InscripcionController {

    private final InscripcionService inscripcionService;
    private final ProyectoService proyectoService;
    private final JwtUtil jwtUtil;

    @DeleteMapping("/{convocatoriaId}/salir")
    public ResponseEntity<?> salirDeConvocatoria(
            @PathVariable Long convocatoriaId,
            @RequestHeader("Authorization") String bearerToken) {

        String token = bearerToken.replace("Bearer ", "");
        String correo = jwtUtil.extraerCorreo(token);

        List<Proyecto> proyectos = proyectoService.obtenerPorCorreo(correo);
        boolean tieneProyectoEnEsaConvocatoria = proyectos.stream()
                .anyMatch(p -> p.getConvocatoria().equals(convocatoriaId.toString()));

        if (tieneProyectoEnEsaConvocatoria) {
            return ResponseEntity.badRequest().body("❌ No puedes salir porque ya tienes un proyecto registrado en esta convocatoria.");
        }

        inscripcionService.eliminarInscripcion(correo, convocatoriaId);
        return ResponseEntity.ok("✅ Has salido de la convocatoria exitosamente.");
    }
}
