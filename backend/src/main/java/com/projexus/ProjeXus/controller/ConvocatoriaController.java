package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearConvocatoriaDTO;
import com.projexus.ProjeXus.dto.EventoProximoDTO;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.repository.InscripcionConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.ConvocatoriaService;
import com.projexus.ProjeXus.service.ConvocatoriaInvestigadorService;
import com.projexus.ProjeXus.service.InscripcionService;
import com.projexus.ProjeXus.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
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
    private final ConvocatoriaInvestigadorService convocatoriaInvestigadorService;
    private final UsuarioRepository usuarioRepository;
    private final InvestigadorRepository investigadorRepository;
    private final InscripcionService inscripcionService;
    private final JwtUtil jwtUtil;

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

    @Autowired
    private InscripcionConvocatoriaRepository inscripcionRepo;

    @GetMapping("/participantes/total")
    public long contarParticipantesEnConvocatorias() {
        return inscripcionRepo.contarParticipantesUnicos();
    }

    // ✅ REGISTRAR juez en convocatoria
    @PostMapping("/{id}/registrar-juez")
    public ResponseEntity<?> registrarJuezAConvocatoria(
            @PathVariable Long id,
            @RequestHeader("Authorization") String bearerToken) {

        try {
            String token = bearerToken.replace("Bearer ", "");
            String correo = jwtUtil.extraerCorreo(token);

            Usuario usuario = usuarioRepository.findByCorreo(correo);
            if (usuario == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("❌ Usuario no válido");
            }

            Investigador investigador = investigadorRepository.findByUsuario(usuario);
            if (investigador == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("❌ Este usuario no es un juez");
            }

            // ✅ Validar si ya está registrado
            boolean registrado = convocatoriaInvestigadorService.estaRegistrado(id, usuario.getId());
            if (registrado) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("❌ Ya estás registrado como juez");
            }

            // ✅ Registrar juez
            convocatoriaInvestigadorService.registrarJuezEnConvocatoria(id, usuario.getId());

            return ResponseEntity.ok("✅ Registro exitoso como juez");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("❌ Error interno: " + e.getMessage());
        }
    }

    // ✅ VERIFICAR si ya está registrado como juez
    @GetMapping("/{id}/verificar-inscripcion-juez")
    public ResponseEntity<?> verificarRegistroJuez(
            @PathVariable Long id,
            @RequestHeader("Authorization") String bearerToken) {

        String token = bearerToken.replace("Bearer ", "");
        String correo = jwtUtil.extraerCorreo(token);

        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("❌ Usuario no válido");
        }

        Investigador investigador = investigadorRepository.findByUsuario(usuario);
        if (investigador == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("❌ No es juez registrado");
        }

        boolean registrado = convocatoriaInvestigadorService.estaRegistrado(id, usuario.getId());
        return ResponseEntity.ok(Map.of("inscrito", registrado));
    }

    @GetMapping("/recientes")
    public List<Convocatoria> getConvocatoriasRecientes() {
        return convocatoriaService.getConvocatoriasRecientes();
    }

    @GetMapping("/eventos-proximos")
    public List<EventoProximoDTO> getEventosProximos(
            @RequestParam(defaultValue = "7") int limite) {
        return convocatoriaService.getEventosProximos(limite);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Convocatoria> obtenerConvocatoriaPorId(@PathVariable Long id) {
        Convocatoria convocatoria = convocatoriaService.obtenerPorId(id);
        if (convocatoria == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(convocatoria);
    }

}
