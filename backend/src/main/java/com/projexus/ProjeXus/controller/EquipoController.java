package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearEquipoProyectoDTO;
import com.projexus.ProjeXus.dto.EliminarIntegranteDTO;
import com.projexus.ProjeXus.dto.EquipoDTO;
import com.projexus.ProjeXus.dto.InvitacionHistorialDTO;
import com.projexus.ProjeXus.dto.InvitacionIntegranteDTO;
import com.projexus.ProjeXus.dto.ResponderInvitacionDTO;
import com.projexus.ProjeXus.dto.TransferirLiderDTO;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.EquipoIntegrante;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.EquipoIntegranteRepository;
import com.projexus.ProjeXus.repository.EquipoRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.service.EquipoService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/equipos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class EquipoController {

    @Autowired
    private EquipoService equipoService;
    @Autowired
    private EquipoRepository equipoRepository;
    @Autowired
    private ProyectoRepository proyectoRepository;
    @Autowired
    private EquipoIntegranteRepository equipoIntegranteRepository;

    // Crear equipo (puede o no asociarse a un proyecto)
    @PostMapping
    public ResponseEntity<?> crearEquipo(@RequestBody CrearEquipoProyectoDTO dto) {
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
            // equipo.setIntegrantes(integrantes);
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
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // Obtener todos los equipos activos (opcional, puede filtrarse por
    // usuario/proyecto)
    @GetMapping
    public List<EquipoDTO> obtenerTodosActivos() {
        List<Equipo> equipos = equipoRepository.findByActivoTrue();
        return equipos.stream().map(EquipoDTO::new).toList();
    }

    // Obtener integrantes de un equipo
    @GetMapping("/{id}/integrantes")
    public ResponseEntity<?> obtenerIntegrantes(@PathVariable Long id) {
        List<EquipoIntegrante> relaciones = equipoIntegranteRepository.findByEquipoId(id.intValue());
        List<Map<String, Object>> integrantes = relaciones.stream()
                .map(rel -> {
                    Usuario u = rel.getUsuario();
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", u.getId());
                    map.put("nombre", u.getNombres() + " " + u.getApellidoPaterno());
                    map.put("correo", u.getCorreo());
                    map.put("rol", rel.getRol());
                    map.put("status", rel.getStatus());
                    return map;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(integrantes);
    }

    // Unirse a equipo por código de invitación
    @PostMapping("/unirse")
    public ResponseEntity<?> unirseEquipo(@RequestBody Map<String, String> request) {
        String codInvitacion = request.get("codInvitacion");
        Long usuarioId = Long.parseLong(request.get("usuarioId"));

        Optional<Equipo> equipoOpt = equipoService.buscarPorCodInvitacion(codInvitacion);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Código de invitación inválido.");
        }
        Equipo equipo = equipoOpt.get();

        try {
            boolean asignado = equipoService.agregarUsuarioAEquipo(usuarioId, equipo.getId());
            if (!asignado) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("No se pudo unir al equipo. Verifica que haya cupo, que no estés ya en uno de este proyecto, o que el código sea correcto.");
            }
            return ResponseEntity.ok("Usuario agregado al equipo correctamente.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error del servidor.");
        }
    }

    // Eliminar integrante (solo líder puede hacerlo, lo validas en servicio)
    @PostMapping("/eliminar-integrante")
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

    // Eliminar equipo (desactiva y elimina integrantes)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarEquipo(@PathVariable Long id) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Equipo equipo = equipoOpt.get();

        // Validar que el equipo no tenga proyecto activo
        if (equipo.getProyecto() != null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("El equipo tiene un proyecto asociado.");
        }

        // Elimina todos los integrantes
        List<EquipoIntegrante> integrantes = equipoIntegranteRepository.findByEquipoId(id.intValue());
        equipoIntegranteRepository.deleteAll(integrantes);

        // Elimina el equipo
        equipoRepository.deleteById(id);

        return ResponseEntity.ok("Equipo eliminado correctamente.");
    }

    // Desactivar equipo (eliminación lógica)
    @PutMapping("/{id}/desactivar")
    public ResponseEntity<?> desactivarEquipo(@PathVariable Long id) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
        }
        Equipo equipo = equipoOpt.get();
        equipo.setActivo(false);
        equipoRepository.save(equipo);

        // Opcional: desactivar integrantes
        List<EquipoIntegrante> integrantes = equipoIntegranteRepository.findByEquipoId(id.intValue());
        for (EquipoIntegrante ei : integrantes) {
            ei.setStatus("INACTIVO");
        }
        equipoIntegranteRepository.saveAll(integrantes);

        return ResponseEntity.ok("Equipo desactivado correctamente");
    }

    // Cambiar nombre de equipo (solo líder puede hacerlo, lo validas en servicio)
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

    // Asociar equipo existente a un proyecto (flujo especial)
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

    // Saber si un equipo se puede eliminar (no tiene proyecto)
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

    // Obtener proyectos de un equipo (puedes simplificar si solo hay uno)
    @GetMapping("/{id}/proyectos")
    public ResponseEntity<?> obtenerProyectosDelEquipo(@PathVariable Long id) {
        Optional<Equipo> equipoOpt = equipoRepository.findById(id);
        if (equipoOpt.isEmpty())
            return ResponseEntity.notFound().build();
        Equipo equipo = equipoOpt.get();
        if (equipo.getProyecto() == null)
            return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(List.of(equipo.getProyecto()));
    }

    // Buscar por nombre de equipo
    @GetMapping("/buscar")
    public ResponseEntity<?> buscarPorNombre(@RequestParam String nombre) {
        Optional<Equipo> equipo = equipoService.buscarPorNombre(nombre);
        return equipo.isPresent()
                ? ResponseEntity.ok(equipo.get())
                : ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
    }

    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<?> equiposPorUsuario(@PathVariable Long usuarioId) {
        List<EquipoIntegrante> relaciones = equipoIntegranteRepository.findByUsuarioId(usuarioId.intValue());
        List<EquipoDTO> equipos = relaciones.stream()
                .filter(rel -> "ACTIVO".equalsIgnoreCase(rel.getStatus()))
                .map(rel -> new EquipoDTO(rel.getEquipo()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(equipos);
    }

    @PostMapping("/invitar")
    public ResponseEntity<?> invitarIntegrante(@RequestBody InvitacionIntegranteDTO dto) {
        try {
            equipoService.invitarIntegrante(dto);
            return ResponseEntity.ok("Invitación enviada correctamente");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error en el servidor");
        }
    }

    @PostMapping("/responder-invitacion")
    public ResponseEntity<?> responderInvitacion(@RequestBody ResponderInvitacionDTO dto) {
        try {
            equipoService.responderInvitacion(dto.getEquipoId(), dto.getUsuarioId(), dto.getAceptar());
            return ResponseEntity.ok("Respuesta procesada correctamente");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error en el servidor");
        }
    }

    @GetMapping("/usuario/{usuarioId}/invitaciones")
    public ResponseEntity<?> historialInvitaciones(@PathVariable Long usuarioId) {
        List<EquipoIntegrante> invitaciones = equipoIntegranteRepository.findByUsuarioId(usuarioId.intValue());
        List<InvitacionHistorialDTO> historial = invitaciones.stream()
                .map(ei -> {
                    InvitacionHistorialDTO dto = new InvitacionHistorialDTO();
                    dto.setEquipoId(ei.getEquipo().getId());
                    dto.setNombreEquipo(ei.getEquipo().getNombre());
                    dto.setStatus(ei.getStatus());
                    dto.setRol(ei.getRol());
                    dto.setFechaInvitacion(ei.getFechaInvitacion());
                    dto.setFechaUnion(ei.getFechaUnion());
                    return dto;
                })
                .toList();
        return ResponseEntity.ok(historial);
    }

    @PostMapping("/expulsar-integrante")
    public ResponseEntity<?> expulsarIntegrante(@RequestBody EliminarIntegranteDTO dto) {
        try {
            equipoService.expulsarIntegrante(dto.getEquipoId(), dto.getIntegranteId(), dto.getLiderId());
            return ResponseEntity.ok("Integrante expulsado correctamente");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error en el servidor");
        }
    }

    @PutMapping("/transferir-liderazgo")
    public ResponseEntity<?> transferirLiderazgo(@RequestBody TransferirLiderDTO dto) {
        try {
            equipoService.transferirLiderazgo(dto.getEquipoId(), dto.getNuevoLiderId(), dto.getActualLiderId());
            return ResponseEntity.ok("Liderazgo transferido correctamente");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error en el servidor");
        }
    }

    @PostMapping("/abandonar")
    public ResponseEntity<?> abandonarEquipo(@RequestBody Map<String, Long> body) {
        try {
            equipoService.abandonarEquipo(body.get("equipoId"), body.get("integranteId"));
            return ResponseEntity.ok("Integrante ha abandonado el equipo correctamente.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

}
