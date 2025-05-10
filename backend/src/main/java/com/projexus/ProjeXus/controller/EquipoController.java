package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.EquipoDTO;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.Institucion;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.EquipoRepository;
import com.projexus.ProjeXus.repository.InstitucionRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.EquipoService;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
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

    // Crear equipo
    @PostMapping
    public ResponseEntity<?> crearEquipo(@RequestBody Map<String, String> request) {
        try {
            String nombre = request.get("nombre");
            int integrantes = Integer.parseInt(request.get("integrantes"));
            Integer institucionId = Integer.parseInt(request.get("institucion"));
            Optional<Institucion> institucionOpt = institucionRepository.findById(institucionId);
            String area = request.get("area");
            Long usuarioId = Long.parseLong(request.get("usuarioId"));

            Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);
            if (usuarioOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado.");
            }

            Usuario lider = usuarioOpt.get();

            Equipo equipo = new Equipo();
            equipo.setNombre(nombre);
            equipo.setInstitucion(institucionOpt.get());
            equipo.setArea(area);
            equipo.setInstitucion(institucionOpt.get());
            equipo.setIntegrantes(integrantes);
            equipo.setCodInvitacion(UUID.randomUUID().toString().substring(0, 8)); // generar código
            equipo.setLider(lider); // ← ESTO ES CLAVE
            equipo.setFechaCreacion(LocalDateTime.now());

            Equipo nuevo = equipoRepository.save(equipo);

            Equipo equipoGuardado = equipoRepository.findById(nuevo.getId()).orElseThrow();

            // Agregamos también al líder como parte del equipo
            lider.setEquipo(equipoGuardado);
            usuarioRepository.saveAndFlush(lider);

            return ResponseEntity.ok(new EquipoDTO(equipoGuardado));
        } catch (Exception e) {
            e.printStackTrace(); // 👈 esto lo ves en consola backend
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/buscar")
    public ResponseEntity<?> buscarPorNombre(@RequestParam String nombre) {
        Optional<Equipo> equipo = equipoService.buscarPorNombre(nombre);
        return equipo.isPresent()
                ? ResponseEntity.ok(equipo.get())
                : ResponseEntity.status(HttpStatus.NOT_FOUND).body("Equipo no encontrado");
    }

    // Unirse a equipo con código de invitación
    @PostMapping("/unirse")
    public ResponseEntity<?> unirseEquipo(@RequestBody Map<String, String> request) {
        String codigo = request.get("codigo");
        String usuarioIdStr = request.get("usuarioId");

        if (codigo == null || usuarioIdStr == null) {
            return ResponseEntity.badRequest().body("Faltan datos requeridos.");
        }

        Optional<Equipo> equipoOpt = equipoRepository.findByCodInvitacion(codigo);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Código de invitación inválido.");
        }

        Optional<Usuario> usuarioOpt;
        try {
            usuarioOpt = usuarioRepository.findById(Long.parseLong(usuarioIdStr));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("ID de usuario no válido.");
        }

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado.");
        }

        Usuario usuario = usuarioOpt.get();
        Equipo equipo = equipoOpt.get();

        if (usuario.getEquipo() != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("El usuario ya pertenece a un equipo.");
        }

        long integrantesActuales = usuarioRepository.countByEquipoId(equipo.getId());
        if (integrantesActuales >= equipo.getIntegrantes()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("El equipo ya está completo.");
        }

        usuario.setEquipo(equipo);
        usuarioRepository.save(usuario);

        return ResponseEntity.ok("Usuario agregado al equipo correctamente.");
    }
}
