package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.InvestigadorDTO;
import com.projexus.ProjeXus.model.DocumentoInvestigador;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.SupabaseStorageService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.projexus.ProjeXus.repository.DocumentoInvestigadorRepository;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.Map;
import java.util.Optional;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

@RestController
@RequestMapping("/api/investigador")
@CrossOrigin(origins = "*")
public class InvestigadorController {

    @Autowired
    private InvestigadorRepository investigadorRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private DocumentoInvestigadorRepository documentoInvestigadorRepository;

    @Autowired
    private SupabaseStorageService supabaseStorageService;

    @PersistenceContext
    private EntityManager entityManager;

    @PostMapping("/guardar-datos")
    public ResponseEntity<?> guardarDatos(@RequestBody InvestigadorDTO dto) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(dto.getUsuarioId());
        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "mensaje", "Usuario no encontrado"));
        }

        if (investigadorRepository.existsById(dto.getUsuarioId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "mensaje", "Ya existe un registro de investigador para este usuario"));
        }

        Usuario usuario = usuarioOpt.get();
        Investigador investigador = new Investigador();
        investigador.setUsuario(usuario);
        investigador.setClaveIdentificacion(dto.getClaveIdentificacion());
        investigador.setAfiliaciones(dto.getAfiliaciones());
        investigador.setInstitucionAdscripcion(dto.getInstitucionAdscripcion());
        investigador.setNivelAcademico(dto.getNivelAcademico());
        investigador.setGradoAcademico(dto.getGradoAcademico());
        investigador.setEspecialidad(dto.getEspecialidad());
        investigador.setProyectosDestacados(dto.getProyectosDestacados());
        investigador.setDocumentosRequeridos(dto.getDocumentosRequeridos());
        investigador.setEstatusValidacion(false);

        investigadorRepository.save(investigador);

        return ResponseEntity.ok(Map.of(
                "mensaje", "Datos guardados correctamente",
                "usuarioId", usuario.getId()));
    }

    @GetMapping("/verificar-registro")
    public ResponseEntity<?> verificarRegistro(@RequestParam String correo) {
        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(false);
        }
        boolean yaRegistrado = investigadorRepository.existsById(usuario.getId());
        return ResponseEntity.ok(yaRegistrado);
    }

    @GetMapping
    public ResponseEntity<List<InvestigadorDTO>> listarJueces() {
        List<Investigador> investigadores = investigadorRepository.findAll();

        List<InvestigadorDTO> dtos = investigadores.stream().map(investigador -> {
            Usuario usuario = investigador.getUsuario();
            if (usuario == null)
                return null;

            return new InvestigadorDTO(
                    usuario.getId(),
                    usuario.getNombres(),
                    usuario.getCorreo(),
                    investigador.getClaveIdentificacion(),
                    investigador.getAfiliaciones(),
                    investigador.getInstitucionAdscripcion(),
                    investigador.getNivelAcademico(),
                    investigador.getGradoAcademico(),
                    investigador.getEspecialidad(),
                    investigador.getEstatusValidacion(),
                    investigador.getFechaValidacion());
        }).filter(Objects::nonNull).toList();

        return ResponseEntity.ok(dtos);
    }

    // OPCIONAL: Validar juez
    @PutMapping("/validar/{id}")
    public ResponseEntity<String> validarInvestigador(@PathVariable Long id) {
        Investigador investigador = investigadorRepository.findById(id).orElse(null);
        if (investigador == null) {
            return ResponseEntity.status(404).body("Investigador no encontrado");
        }

        investigador.setEstatusValidacion(true);
        investigador.setFechaValidacion(LocalDate.now());
        investigadorRepository.save(investigador);

        return ResponseEntity.ok("✅ Investigador validado correctamente");
    }

    @PostMapping("/subir-documento")
    public ResponseEntity<?> subirDocumento(
            @RequestParam("archivo") MultipartFile archivo,
            @RequestParam("tipo") String tipo,
            @RequestParam("categoria") String categoria,
            @RequestParam("investigadorId") Long investigadorId) {

        try {
            if (!archivo.getContentType().equals("application/pdf")) {
                return ResponseEntity.badRequest().body("Solo se permiten archivos PDF.");
            }

            String nombreFinal = "investigador_" + investigadorId + "_" + UUID.randomUUID() + ".pdf";
            String bucket = "documentos-investigadores";

            String url = supabaseStorageService.subirArchivoConNombre(archivo, bucket, nombreFinal);

            DocumentoInvestigador doc = new DocumentoInvestigador();
            doc.setInvestigadorId(investigadorId);
            doc.setTipo(tipo);
            doc.setCategoria(categoria);
            doc.setUrl(url);
            doc.setNombreOriginal(archivo.getOriginalFilename());
            documentoInvestigadorRepository.save(doc);

            return ResponseEntity.ok("✅ Documento subido correctamente");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("❌ Error al subir el documento: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerInvestigadorPorId(@PathVariable Long id) {
        Optional<Investigador> investigadorOpt = investigadorRepository.findById(id);
        if (investigadorOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Investigador no encontrado");
        }

        Investigador investigador = investigadorOpt.get();
        return ResponseEntity.ok(Map.of(
            "usuarioId", investigador.getUsuarioId(),
            "estatusValidacion", investigador.getEstatusValidacion()
        ));
    }


}
