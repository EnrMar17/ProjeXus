package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearConvocatoriaDTO;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.service.ConvocatoriaService;
import com.projexus.ProjeXus.service.InscripcionService;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/convocatorias")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ConvocatoriaController {

    private final ConvocatoriaService convocatoriaService;
    private final JwtUtil jwtUtil;
    private final UsuarioRepository usuarioRepository;
    private final InscripcionService inscripcionService;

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

    @PostMapping("/{id}/inscripcion")
    public ResponseEntity<?> inscribirUsuarioAConvocatoria(
            @PathVariable Long id,
            @RequestHeader("Authorization") String bearerToken) {

        String token = bearerToken.replace("Bearer ", "");

        String correo = jwtUtil.extraerCorreo(token);

        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("❌ Usuario no válido");
        }

        inscripcionService.inscribir(usuario.getId(), id);
        long total = inscripcionService.contarInscritos(id);

        return ResponseEntity.ok(Map.of(
                "message", "Inscripción exitosa",
                "totalInscritos", total));
    }

    @GetMapping("/{id}/inscritos/count")
    public ResponseEntity<?> contarInscritos(@PathVariable Long id) {
        long total = inscripcionService.contarInscritos(id);
        return ResponseEntity.ok(Map.of("count", total));
    }

    @GetMapping("/mis-inscripciones")
    public ResponseEntity<?> misConvocatorias(
            @RequestHeader("Authorization") String bearerToken) {

        String token = bearerToken.replace("Bearer ", "");
        String correo = jwtUtil.extraerCorreo(token);

        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("❌ Usuario no válido");
        }

        return ResponseEntity.ok(inscripcionService.convocatoriasDeUsuario(usuario.getId()));
    }

}
