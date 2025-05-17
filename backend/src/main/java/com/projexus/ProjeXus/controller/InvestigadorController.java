package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.InvestigadorDTO;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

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
        Usuario usuario = usuarioRepository.findById(dto.usuarioId).orElse(null);
        if (usuario == null) return "Usuario no encontrado";

        Investigador investigador = new Investigador();
        investigador.setUsuario(usuario);
        investigador.setTipoIdentificacion(dto.tipoIdentificacion);
        investigador.setClaveIdentificacion(dto.claveIdentificacion);
        investigador.setAfiliaciones(dto.afiliaciones);
        investigador.setInstitucionAdscripcion(dto.institucionAdscripcion);
        investigador.setNivelAcademico(dto.nivelAcademico);
        investigador.setGradoAcademico(dto.gradoAcademico);
        investigador.setEspecialidad(dto.especialidad);
        investigador.setProyectosDestacados(dto.proyectosDestacados);
        investigador.setDocumentosRequeridos(dto.documentosRequeridos);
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
}
