package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDetalleDTO;
import com.projexus.ProjeXus.dto.ProyectoSimpleDTO;
import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.InscripcionProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.CambioProyectoRepository;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InscripcionProyectoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.ProyectoService;
import com.projexus.ProjeXus.repository.ProyectoRepository;

import lombok.RequiredArgsConstructor;

import com.projexus.ProjeXus.service.InscripcionProyectoService;
import com.projexus.ProjeXus.service.InscripcionService;
import com.projexus.ProjeXus.util.JwtUtil;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Optional;

@RestController
@RequestMapping("/api/proyectos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ProyectoController {

    private final ProyectoService proyectoService;
    private final JwtUtil jwtUtil;
    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;
    @Autowired
    private InscripcionService inscripcionService;
    @Autowired
    private ProyectoRepository proyectoRepository;
    @Autowired
    private InscripcionProyectoRepository inscripcionProyectoRepository;
    @Autowired
    private InscripcionProyectoService inscripcionProyectoService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @GetMapping("/convocatoria/mas-popular")
    public ResponseEntity<Map<String, Object>> getConvocatoriaMasPopular() {
        return ResponseEntity.ok(proyectoService.obtenerConvocatoriaMasPopular());
    }

    @GetMapping("/por-convocatoria")
    public ResponseEntity<List<Map<String, Object>>> getProyectosPorConvocatoria() {
        return ResponseEntity.ok(proyectoService.obtenerProyectosPorConvocatoria());
    }

    @GetMapping
    public List<ProyectoDTO> obtenerTodos(@RequestParam(required = false) String correo) {
        if (correo != null) {
            // Si tu método obtenerPorCorreo también regresa DTOs, está bien:
            return proyectoService.obtenerPorCorreo(correo)
                    .stream()
                    .map(ProyectoDTO::new)
                    .collect(Collectors.toList());
            // Si ya existe un método que retorna DTOs, solo retorna eso.
        } else {
            return proyectoService.obtenerTodos();
        }
    }

    @PostMapping
    public ResponseEntity<?> guardarProyecto(
            @RequestBody CrearProyectoDTO dto,
            @RequestHeader("Authorization") String bearerToken) {
        try {
            String token = bearerToken.replace("Bearer ", "");
            String correo = jwtUtil.extraerCorreo(token);

            // Verificar inscripción en la convocatoria
            boolean estaInscrito = inscripcionService.estaInscrito(correo, dto.getConvocatoriaId().longValue());
            if (!estaInscrito) {
                Usuario usuario = usuarioRepository.findByCorreo(correo);
                inscripcionService.inscribir(usuario.getId(), dto.getConvocatoriaId().longValue());
            }

            // Asigna el correo al DTO (así en el service se guarda correctamente)
            dto.setCorreo(correo);

            // Por buenas prácticas, siempre asegúrate que evaluacionesRealizadas llegue en
            // 0 (aunque el frontend lo mande)
            dto.setEvaluacionesRealizadas(0);

            // Llama al service (el service hace toda la lógica y guarda el PDF,
            // evaluaciones, etc)
            Proyecto guardado = proyectoService.crearProyectoDesdeDTO(dto);

            // Inscribe automáticamente al usuario en el proyecto
            Usuario usuario = usuarioRepository.findByCorreo(correo);
            inscripcionProyectoService.inscribirUsuarioAProyectoSeguro(usuario.getId(), guardado.getId().longValue());

            return ResponseEntity.ok(guardado);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("❌ Error al registrar el proyecto: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarProyecto(@PathVariable Integer id) {
        try {
            // Verifica si el proyecto existe
            if (!proyectoRepository.existsById(id)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("❌ Proyecto no encontrado");
            }

            // Convierte Integer → Long para usar en el repositorio de inscripciones
            inscripcionProyectoRepository.deleteByProyectoId(id.longValue());

            // Elimina el proyecto
            proyectoRepository.deleteById(id);

            return ResponseEntity.ok("✅ Proyecto eliminado correctamente");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("❌ Error interno al eliminar el proyecto: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Proyecto> actualizarProyecto(@PathVariable Integer id, @RequestBody Proyecto proyecto) {
        proyecto.setId(id); // Asegura que el ID del path se use
        Proyecto actualizado = proyectoService.guardar(proyecto); // Reutiliza la lógica de guardar
        return ResponseEntity.ok(actualizado);
    }

    @GetMapping("/convocatoria-id-por-titulo")
    public ResponseEntity<Long> obtenerConvocatoriaIdPorTitulo(@RequestParam String titulo) {
        Optional<Proyecto> proyecto = proyectoRepository.findByTitulo(titulo);
        if (proyecto.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(proyecto.get().getConvocatoria().getId());
    }

    @Autowired
    private CambioProyectoRepository cambioRepo;

    @GetMapping("/{id}/historial")
    public List<CambioProyecto> obtenerHistorial(@PathVariable Integer id) {
        Proyecto proyecto = proyectoService.obtenerPorId(id);
        return cambioRepo.findByProyecto(proyecto);
    }

    @GetMapping("/proyectos-asignados/{investigadorId}")
    public List<ProyectoDTO> getProyectosAsignados(@PathVariable Long investigadorId) {
        return proyectoService.obtenerProyectosAsignadosPorInvestigador(investigadorId);
    }

    @PutMapping("/{id}/evaluacion-final")
    public ResponseEntity<?> actualizarEvaluacionPorFase(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> payload) {

        Proyecto proyecto = proyectoRepository.findById(id).orElse(null);
        if (proyecto == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("❌ Proyecto no encontrado");
        }

        String fase = payload.get("fase").toString(); // "regional", "estatal" o "nacional"
        Double calificacion = Double.valueOf(payload.get("calificacion").toString());

        switch (fase.toLowerCase()) {
            case "regional" -> proyecto.setCalificacionRegional(calificacion);
            case "estatal" -> proyecto.setCalificacionEstatal(calificacion);
            case "nacional" -> proyecto.setCalificacionNacional(calificacion);
            default -> {
                return ResponseEntity.badRequest().body("❌ Fase inválida");
            }
        }

        if (payload.containsKey("comentariosGenerales")) {
            proyecto.setComentariosGenerales(payload.get("comentariosGenerales").toString());
        }

        proyectoRepository.save(proyecto);
        return ResponseEntity.ok("✅ Evaluación final actualizada correctamente");
    }

    @GetMapping("/{id}")
    public ResponseEntity<Proyecto> obtenerProyectoPorId(@PathVariable Integer id) {
        Proyecto proyecto = proyectoService.obtenerPorId(id);
        return ResponseEntity.ok(proyecto);
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<ProyectoSimpleDTO> listarProyectosPorUsuario(@PathVariable Long usuarioId) {
        List<Proyecto> proyectos = inscripcionProyectoService.proyectosDeUsuario(usuarioId);
        return proyectos.stream()
                .map(ProyectoSimpleDTO::new)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}/detalle")
    public ResponseEntity<ProyectoDetalleDTO> obtenerDetalleProyecto(@PathVariable Integer id) {
        ProyectoDetalleDTO dto = proyectoService.obtenerDetallePorId(id);
        return ResponseEntity.ok(dto);
    }

}
