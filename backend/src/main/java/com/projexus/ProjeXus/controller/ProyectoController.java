package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.repository.CambioProyectoRepository;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.service.ProyectoService;
import lombok.RequiredArgsConstructor;
import com.projexus.ProjeXus.service.InscripcionService;
import com.projexus.ProjeXus.util.JwtUtil;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    @GetMapping
    public List<Proyecto> obtenerTodos(@RequestParam(required = false) String correo) {
        if (correo != null) {
            return proyectoService.obtenerPorCorreo(correo);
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
                return ResponseEntity.badRequest().body("❌ No estás inscrito en esta convocatoria.");
            }

            // ✅ Buscar el nombre de la convocatoria
            Convocatoria convocatoria = convocatoriaRepository.findById(dto.getConvocatoriaId().longValue())
                    .orElseThrow(() -> new IllegalArgumentException("Convocatoria no encontrada"));

            // Crear el proyecto
            Proyecto proyecto = new Proyecto();
            proyecto.setTitulo(dto.getTitulo());
            proyecto.setCategoria(dto.getCategoria());
            proyecto.setImpacto(dto.getImpacto());
            proyecto.setResumen(dto.getResumen());
            proyecto.setPalabrasClave(dto.getPalabrasClave());
            proyecto.setPresupuesto(dto.getPresupuesto());
            proyecto.setMetodologia(dto.getMetodologia());
            proyecto.setImpacto_social(dto.getImpacto_social());
            proyecto.setConvocatoria(convocatoria); // ✅ Muestra el nombre
            proyecto.setCorreo(correo);
            proyecto.setEstado("En revisión");
            proyecto.setFechaRegistro(dto.getFechaRegistro());

            Proyecto guardado = proyectoService.guardar(proyecto);

            return ResponseEntity.ok(guardado);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("❌ Error al registrar el proyecto: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarProyecto(@PathVariable Integer id) {
        try {
            proyectoService.eliminar(id);
            return ResponseEntity.ok("Proyecto eliminado correctamente");
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error interno al eliminar el proyecto: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Proyecto> actualizarProyecto(@PathVariable Integer id, @RequestBody Proyecto proyecto) {
        proyecto.setId(id); // Asegura que el ID del path se use
        Proyecto actualizado = proyectoService.guardar(proyecto); // Reutiliza la lógica de guardar
        return ResponseEntity.ok(actualizado);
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

}
