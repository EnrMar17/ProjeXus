package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.InscripcionProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.InscripcionProyectoRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;

import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import java.util.List;

@Service
public class InscripcionProyectoService {
    @Autowired
    private InscripcionProyectoRepository repo;
    @Autowired
    private UsuarioRepository usuarioRepo;
    @Autowired
    private ProyectoRepository proyectoRepo;

    @Autowired
    private InscripcionProyectoRepository inscripcionProyectoRepository;

    @Transactional

    public void inscribirUsuarioAProyectoSeguro(Long usuarioId, Long proyectoId) {
        if (!repo.existsByUsuario_IdAndProyecto_Id(usuarioId, proyectoId)) {
            Usuario usuario = usuarioRepo.findById(usuarioId)
                    .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
            Proyecto proyecto = proyectoRepo.findById(proyectoId.intValue())
                    .orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado"));

            InscripcionProyecto insc = new InscripcionProyecto();
            insc.setUsuario(usuario);
            insc.setProyecto(proyecto);
            repo.save(insc);
        }
    }

    @Transactional
    public void eliminarInscripcionProyecto(Long usuarioId, Long proyectoId) {
        repo.deleteByUsuario_IdAndProyecto_Id(usuarioId, proyectoId);
    }

    // Devuelve la lista de proyectos a los que está inscrito un usuario
    public List<Proyecto> proyectosDeUsuario(Long usuarioId) {
        List<InscripcionProyecto> inscripciones = inscripcionProyectoRepository.findByUsuario_Id(usuarioId);
        return inscripciones.stream()
                .map(InscripcionProyecto::getProyecto)
                .collect(Collectors.toList());
    }

}
