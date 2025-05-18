package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.InvestigadorDTO;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping("/guardar-datos")
    public String guardarDatos(@RequestBody InvestigadorDTO dto) {
        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId()).orElse(null);
        if (usuario == null) return "Usuario no encontrado";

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
        if (usuario == null) return false;
        return investigadorRepository.existsByUsuario(usuario);
    }

    @GetMapping
    public ResponseEntity<List<InvestigadorDTO>> listarJueces() {
        List<Investigador> investigadores = investigadorRepository.findAll();

        List<InvestigadorDTO> dtos = investigadores.stream().map(investigador -> {
            Usuario usuario = investigador.getUsuario();
            if (usuario == null) return null;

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
                    investigador.getFechaValidacion()
            );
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
}
