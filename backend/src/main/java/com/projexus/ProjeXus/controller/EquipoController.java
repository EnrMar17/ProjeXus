package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.EliminarIntegranteDTO;
import com.projexus.ProjeXus.dto.EquipoDTO;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.Institucion;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.EquipoRepository;
import com.projexus.ProjeXus.repository.InstitucionRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.EquipoService;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/equipos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class EquipoController {

    @Autowired
    private EquipoService equipoService;

    @Autowired
    private InstitucionRepository institucionRepository;

    @Autowired
    private EquipoRepository equipoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ProyectoRepository proyectoRepository;

    // Crear equipo
    @PostMapping
    public ResponseEntity<?> crearEquipo(@RequestBody Map<String, String> request) {
        try {
            String nombre = request.get("nombre");
            int integrantes = Integer.parseInt(request.get("integrantes"));
            Integer institucionId = Integer.parseInt(request.get("institucion"));
            String area = request.get("area");
            Long usuarioId = Long.parseLong(request.get("usuarioId"));
            Integer proyectoId = Integer.parseInt(request.get("proyectoId"));

            Optional<Institucion> institucionOpt = institucionRepository.findById(institucionId);
            Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);
            Optional<Proyecto> proyectoOpt = proyectoRepository.findById(proyectoId);

            if (usuarioOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado.");
            }

            if (institucionOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Institución no encontrada.");
            }

            if (proyectoOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Proyecto no encontrado.");
            }

            Usuario lider = usuarioOpt.get();
            Proyecto proyecto = proyectoOpt.get();

            Equipo equipo = new Equipo();
            equipo.setNombre(nombre);
            equipo.setInstitucion(institucionOpt.get());
            equipo.setArea(area);
            //equipo.setIntegrantes(integrantes);
            equipo.setCodInvitacion(UUID.randomUUID().toString().substring(0, 8));
            equipo.setLider(lider);
            equipo.setFechaCreacion(LocalDateTime.now());
            equipo.setProyecto(proyecto); // <- Esta línea asigna el proyecto al equipo

            Equipo nuevo = equipoRepository.save(equipo);

            // Asignamos el equipo al líder
            lider.setEquipo(nuevo);
            usuarioRepository.saveAndFlush(lider);

            return ResponseEntity.ok(new EquipoDTO(nuevo));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarEquipo(@PathVariable Long id) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Equipo equipo = equipoOpt.get();

        if (equipo.getProyecto() != null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("El equipo tiene un proyecto asociado.");
        }

        // 1️⃣ Desasociar usuarios que apuntan al equipo
        List<Usuario> usuarios = usuarioRepository.findByEquipo_Id(equipo.getId());
        for (Usuario usuario : usuarios) {
            usuario.setEquipo(null);
        }
        usuarioRepository.saveAll(usuarios);

        // 2️⃣ Desasociar al proyecto si está mal sincronizado (opcional)
        List<Proyecto> proyectos = proyectoRepository.findByEquipo_Id(equipo.getId());
        for (Proyecto proyecto : proyectos) {
            proyecto.setEquipo(null);
        }
        proyectoRepository.saveAll(proyectos);

        // 3️⃣ Eliminar el equipo
        equipoRepository.deleteById(id);
        return ResponseEntity.ok("Equipo eliminado correctamente.");
    }

    @GetMapping("/{id}/puedeEliminar")
    public ResponseEntity<?> puedeEliminar(@PathVariable Long id) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Equipo equipo = equipoOpt.get();
        boolean puedeEliminar = equipo.getProyecto() == null;

        return ResponseEntity.ok(Map.of("puedeEliminar", puedeEliminar));
    }

    @GetMapping("/{id}/integrantes")
    public ResponseEntity<?> obtenerIntegrantes(@PathVariable Long id) {
        List<Usuario> integrantes = usuarioRepository.findByEquipo_Id(id);
        return ResponseEntity.ok(integrantes);
    }

    @GetMapping("/buscar")
    public ResponseEntity<?> buscarPorNombre(@RequestParam String nombre) {
        Optional<Equipo> equipo = equipoService.buscarPorNombre(nombre);
        return equipo.isPresent()
                ? ResponseEntity.ok(equipo.get())
                : ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
    }

    @PostMapping("/api/equipos/eliminar-integrante")
    public ResponseEntity<?> eliminarIntegrante(@RequestBody EliminarIntegranteDTO dto) {
        try {
            equipoService.eliminarIntegrante(dto.getEquipoId(), dto.getIntegranteId());
            return ResponseEntity.ok("Integrante eliminado correctamente");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error en el servidor");
        }
    }

    @PostMapping("/unirse")
    public ResponseEntity<?> unirseEquipo(@RequestBody Map<String, String> request) {
        String codInvitacion = request.get("codInvitacion");
        String usuarioIdStr = request.get("usuarioId");

        if (codInvitacion == null || usuarioIdStr == null) {
            return ResponseEntity.badRequest().body("Faltan datos requeridos.");
        }

        Optional<Equipo> equipoOpt = equipoService.buscarPorCodInvitacion(codInvitacion);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Código de invitación inválido.");
        }

        try {
            Long usuarioId = Long.parseLong(usuarioIdStr);
            Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);

            if (usuarioOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado.");
            }

            Usuario usuario = usuarioOpt.get();

            // Validar que no sea administrador
            if ("administrador".equalsIgnoreCase(usuario.getRol())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("Los administradores no pueden unirse a equipos.");
            }

            boolean asignado = equipoService.asignarUsuarioAEquipo(usuarioId, equipoOpt.get());

            if (!asignado) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("No se pudo unir al equipo. Verifica que haya cupo y que no estés ya en uno.");
            }

            return ResponseEntity.ok("Usuario agregado al equipo correctamente.");
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("ID de usuario no válido.");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error del servidor.");
        }
    }

    @GetMapping
    public List<EquipoDTO> obtenerTodosActivos() {
        List<Equipo> equipos = equipoRepository.findByActivoTrue();
        return equipos.stream()
                .map(EquipoDTO::new)
                .toList();
    }

    @PutMapping("/{id}/desactivar")
    public ResponseEntity<?> desactivarEquipo(@PathVariable Long id) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
        }

        Equipo equipo = equipoOpt.get();
        equipo.setActivo(false);
        equipoRepository.save(equipo);

        return ResponseEntity.ok("Equipo desactivado correctamente");
    }

    @PutMapping("/{id}/editar-nombre")
    public ResponseEntity<?> editarNombreEquipo(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
        }

        String nuevoNombre = body.get("nombre");
        if (nuevoNombre == null || nuevoNombre.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Nombre inválido");
        }

        Equipo equipo = equipoOpt.get();
        equipo.setNombre(nuevoNombre);
        equipoRepository.save(equipo);

        return ResponseEntity.ok("Nombre del equipo actualizado");
    }

    @PostMapping("/crear-para-proyecto")
    public ResponseEntity<?> crearEquipoParaProyecto(@RequestBody Map<String, String> request) {
        try {
            Long proyectoId = Long.parseLong(request.get("proyectoId"));
            String nombreEquipo = request.get("nombreEquipo");
            Long usuarioId = Long.parseLong(request.get("usuarioId"));

            equipoService.crearEquipoParaProyecto(proyectoId, nombreEquipo, usuarioId);

            return ResponseEntity.ok("Equipo creado y asociado al proyecto correctamente");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/asociar-a-proyecto")
    public ResponseEntity<?> asociarEquipoAProyecto(@RequestBody Map<String, String> request) {
        try {
            Long proyectoId = Long.parseLong(request.get("proyectoId"));
            Long equipoId = Long.parseLong(request.get("equipoId"));

            equipoService.asociarEquipoAProyecto(proyectoId, equipoId);

            return ResponseEntity.ok("Equipo asociado al proyecto correctamente");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/cambiar-nombre")
    public ResponseEntity<?> cambiarNombre(@RequestBody Map<String, String> body) {
        String codInvitacion = body.get("codInvitacion");
        String nuevoNombre = body.get("nuevoNombre");

        if (codInvitacion == null || nuevoNombre == null || nuevoNombre.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Datos inválidos");
        }

        Optional<Equipo> equipoOpt = equipoRepository.findByCodInvitacion(codInvitacion);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
        }

        Equipo equipo = equipoOpt.get();
        equipo.setNombre(nuevoNombre);
        equipoRepository.save(equipo);

        return ResponseEntity.ok("Nombre actualizado correctamente");
    }

    @GetMapping("/{id}/proyectos")
    public ResponseEntity<?> obtenerProyectosDelEquipo(@PathVariable Long id) {
        List<Proyecto> proyectos = proyectoRepository.findByEquipo_Id(id);
        return ResponseEntity.ok(proyectos);
    }

    

}
