package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.CrearConvocatoriaDTO;
import com.projexus.ProjeXus.dto.EventoProximoDTO;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.InscripcionProyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Reconocimiento;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InscripcionConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InscripcionProyectoRepository;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.ReconocimientoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.ConvocatoriaService;
import com.projexus.ProjeXus.service.ConvocatoriaInvestigadorService;
import com.projexus.ProjeXus.service.InscripcionService;
import com.projexus.ProjeXus.service.ReconocimientoService;
import com.projexus.ProjeXus.util.JwtUtil;
import com.projexus.ProjeXus.dto.ConvocatoriaActualizarFaseDTO;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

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
    @Autowired
    private ReconocimientoService reconocimientoService;

    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;
    @Autowired
    private ReconocimientoRepository reconocimientoRepository;
    @Autowired
    private InscripcionProyectoRepository inscripcionProyectoRepository;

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

    @PutMapping("/actualizar-fase/{id}")
    public ResponseEntity<?> actualizarFaseYFechas(
            @PathVariable Long id,
            @RequestBody ConvocatoriaActualizarFaseDTO datos) {

        try {
            Optional<Convocatoria> opc = convocatoriaRepository.findById(id);
            if (opc.isEmpty())
                return ResponseEntity.notFound().build();

            Convocatoria c = opc.get();

            Long faseAnterior = c.getFaseTipoId();
            Long nuevaFase = datos.getFaseTipoId() != null ? datos.getFaseTipoId().longValue() : faseAnterior;

            // 1. Generar reconocimientos de participación cuando entra a fase 2 por primera
            // vez
            if (nuevaFase == 2 && faseAnterior != 2) {
                reconocimientoService.generarReconocimientosDeParticipacion(c.getId());
            }

            // 2. Generar reconocimientos por avance desde fase anterior
            if ((nuevaFase == 2 || nuevaFase == 3 || nuevaFase == 4) && !nuevaFase.equals(faseAnterior)) {
                List<InscripcionProyecto> inscripciones = inscripcionProyectoRepository
                        .findByProyecto_Convocatoria_Id(id);

                for (InscripcionProyecto inscripcion : inscripciones) {
                    Usuario usuario = inscripcion.getUsuario();
                    Proyecto proyecto = inscripcion.getProyecto();

                    /*
                     * Evita duplicar reconocimientos
                     * boolean yaExiste = reconocimientoRepository
                     * .findByUsuarioIdAndConvocatoriaId(usuario.getId(), id)
                     * .isPresent();
                     * if (yaExiste)
                     * continue;
                     */
                    Reconocimiento r = new Reconocimiento();
                    r.setClaveUnica("PROJEXUS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                    r.setTipo("AVANCE_FASE");
                    r.setFechaGeneracion(LocalDate.now());
                    r.setUsuario(usuario);
                    r.setConvocatoria(proyecto.getConvocatoria());

                    reconocimientoService.generarReconocimientoPDFParaAvance(r, datos.getFaseTipoId());
                    reconocimientoRepository.save(r);
                }
            }

            // 3. Actualizar los campos
            if (datos.getFaseTipoId() != null)
                c.setFaseTipoId(nuevaFase);

            if (datos.getFechaInicioFase() != null)
                c.setFechaInicioFase(datos.getFechaInicioFase());

            if (datos.getFechaCierreFase() != null)
                c.setFechaCierreFase(datos.getFechaCierreFase());

            if (datos.getFechaInicioEvaluacion() != null)
                c.setFechaInicioEvaluacion(datos.getFechaInicioEvaluacion());

            if (datos.getFechaCierreEvaluacion() != null)
                c.setFechaCierreEvaluacion(datos.getFechaCierreEvaluacion());

            if (datos.getFechaPublicacionResultados() != null)
                c.setFechaPublicacionResultados(datos.getFechaPublicacionResultados());

            if (datos.getFechaCierreOficial() != null)
                c.setFechaCierreOficial(datos.getFechaCierreOficial());

            convocatoriaRepository.save(c);

            System.out.println("⚠️ Datos recibidos:");
            System.out.println("faseTipoId: " + datos.getFaseTipoId());
            System.out.println("fechaInicioFase: " + datos.getFechaInicioFase());
            System.out.println("fechaCierreFase: " + datos.getFechaCierreFase());
            System.out.println("fechaInicioEvaluacion: " + datos.getFechaInicioEvaluacion());
            System.out.println("fechaCierreEvaluacion: " + datos.getFechaCierreEvaluacion());
            System.out.println("fechaPublicacionResultados: " + datos.getFechaPublicacionResultados());
            System.out.println("fechaCierreOficial: " + datos.getFechaCierreOficial());

            return ResponseEntity.ok().build();

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error interno: " + e.getMessage());
        }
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
