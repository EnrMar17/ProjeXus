package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.InvestigadorDTO;
import com.projexus.ProjeXus.model.DocumentoInvestigador;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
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

    @PostMapping("/guardar-datos")
    public String guardarDatos(@RequestBody InvestigadorDTO dto) {
        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId()).orElse(null);
        if (usuario == null)
            return "Usuario no encontrado";

        Investigador investigador = new Investigador();
        investigador.setUsuario(usuario);
        investigador.setTipoIdentificacion(dto.getTipoIdentificacion());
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
        return "Datos guardados correctamente";
    }

    @GetMapping("/verificar-registro")
    public boolean verificarRegistro(@RequestParam String correo) {
        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null)
            return false;
        return investigadorRepository.existsByUsuario(usuario);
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
                    investigador.getTipoIdentificacion(),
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
    public ResponseEntity<?> subirDocumento(@RequestParam("archivo") MultipartFile archivo,
            @RequestParam("tipo") String tipo,
            @RequestParam("categoria") String categoria,
            Principal principal) throws IOException, InterruptedException {

        Usuario usuario = usuarioRepository.findByCorreo(principal.getName());
        if (usuario == null)
            return ResponseEntity.status(401).body("Usuario no autenticado");

        if (categoria.equalsIgnoreCase("identidad")) {
            boolean yaExiste = documentoInvestigadorRepository
                    .findByInvestigadorIdAndCategoria(usuario.getId(), "identidad")
                    .size() > 0;

            if (yaExiste) {
                return ResponseEntity.badRequest().body("❌ Ya has subido un documento de identidad");
            }
        }

        // Subir a Supabase
        String supabaseUrl = "https://<TU_PROYECTO>.supabase.co";
        String supabaseBucket = "documentos-investigadores";
        String supabaseKey = "<TU_SUPABASE_SERVICE_ROLE_KEY>"; // Debe ser secreta, no usar anon-key aquí

        String fileName = "investigador_" + usuario.getId() + "/" + System.currentTimeMillis() + "_"
                + archivo.getOriginalFilename();

        HttpClient httpClient = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(supabaseUrl + "/storage/v1/object/" + supabaseBucket + "/" + fileName))
                .header("Authorization", "Bearer " + supabaseKey)
                .header("Content-Type", archivo.getContentType())
                .PUT(HttpRequest.BodyPublishers.ofByteArray(archivo.getBytes()))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200 && response.statusCode() != 201) {
            return ResponseEntity.status(500).body("Error al subir archivo: " + response.body());
        }

        // Construir URL pública
        String publicUrl = supabaseUrl + "/storage/v1/object/public/" + supabaseBucket + "/" + fileName;

        // Guardar en base de datos
        DocumentoInvestigador doc = new DocumentoInvestigador();
        doc.setInvestigadorId(usuario.getId());
        doc.setTipo(tipo);
        doc.setCategoria(categoria);
        doc.setNombreOriginal(archivo.getOriginalFilename());
        doc.setUrl(publicUrl);
        documentoInvestigadorRepository.save(doc);

        return ResponseEntity.ok("✅ Documento subido correctamente");
    }

}
