package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.Institucion;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.EquipoRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.EquipoService;
import com.projexus.ProjeXus.service.InstitucionService;
import com.projexus.ProjeXus.repository.InstitucionRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class EquipoServiceImpl implements EquipoService {

    @Autowired
    private EquipoRepository equipoRepository;

    @Autowired
    private InstitucionRepository institucionRepository;

    @Override
    public Equipo guardar(Equipo equipo) {
        return equipoRepository.save(equipo);
    }

    @Override
    public Optional<Equipo> buscarPorNombre(String nombre) {
        return equipoRepository.findByNombre(nombre);
    }

    @Override
    public List<Equipo> obtenerTodos() {
        return equipoRepository.findAll();
    }

    @Override
    public Optional<Equipo> buscarPorCodInvitacion(String codInvitacion) {
        return equipoRepository.findByCodInvitacion(codInvitacion);
    }

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public boolean asignarUsuarioAEquipo(Long usuarioId, Equipo equipo) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);
        if (usuarioOpt.isEmpty())
            return false;

        Usuario usuario = usuarioOpt.get();

        // Validar si ya está en un equipo
        if (usuario.getEquipo() != null)
            return false;

        // Validar límite de integrantes
        long integrantesActuales = usuarioRepository.countByEquipoId(equipo.getId());
        if (integrantesActuales >= equipo.getIntegrantes())
            return false;

        usuario.setEquipo(equipo);
        usuarioRepository.save(usuario);
        return true;
    }

    @Override
    public void eliminarIntegrante(Long equipoId, Long integranteId) {
        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        Usuario integrante = usuarioRepository.findById(integranteId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        // Verificar que el usuario pertenece al equipo
        if (integrante.getEquipo() == null || !integrante.getEquipo().getId().equals(equipoId)) {
            throw new IllegalArgumentException("El usuario no pertenece a este equipo");
        }

        // Prevenir que el líder se elimine a sí mismo
        if (equipo.getLider().getId().equals(integranteId)) {
            throw new IllegalArgumentException("El líder no puede eliminarse a sí mismo");
        }

        // Eliminar referencia al equipo
        integrante.setEquipo(null);
        usuarioRepository.save(integrante);
    }

    @Autowired
    private ProyectoRepository proyectoRepository;

    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;

    @Transactional
    @Override
    public Equipo crearEquipoParaProyecto(Long proyectoId, String nombreEquipo, Long usuarioId) {
        Proyecto proyecto = proyectoRepository.findById(proyectoId.intValue())
                .orElseThrow(() -> new IllegalArgumentException("Proyecto no encontrado"));

        if (proyecto.getEquipo() != null) {
            throw new IllegalStateException("Este proyecto ya tiene un equipo asociado");
        }

        Convocatoria convocatoria;
        try {
            Long convocatoriaId = Long.parseLong(proyecto.getConvocatoria());
            convocatoria = convocatoriaRepository.findById(convocatoriaId)
                    .orElseThrow(() -> new IllegalArgumentException("Convocatoria no encontrada"));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("El ID de la convocatoria no es válido");
        }

        if (!"equipos".equalsIgnoreCase(convocatoria.getModalidad())) {
            throw new IllegalStateException("La convocatoria no permite equipos");
        }

        Usuario lider = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        Equipo equipo = new Equipo();
        equipo.setNombre(nombreEquipo);
        equipo.setIntegrantes(convocatoria.getMaximoIntegrantes());
        equipo.setLider(lider);
        // Buscar la institución del líder por su ID
        Integer institucionId = lider.getInstitucionId().intValue();
        Institucion institucion = institucionRepository.findById(institucionId)
                .orElseThrow(() -> new IllegalArgumentException("Institución no encontrada"));

        equipo.setInstitucion(institucion);
        // Asociar la misma institución del líder
        equipoRepository.save(equipo);

        asignarUsuarioAEquipo(usuarioId, equipo);

        proyecto.setEquipo(equipo);
        proyectoRepository.save(proyecto);

        return equipo;
    }

    @Override
    public Equipo asociarEquipoAProyecto(Long proyectoId, Long equipoId) {
        Proyecto proyecto = proyectoRepository.findById(proyectoId.intValue())
                .orElseThrow(() -> new IllegalArgumentException("Proyecto no encontrado"));

        if (proyecto.getEquipo() != null) {
            throw new IllegalStateException("Este proyecto ya tiene un equipo asociado");
        }

        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        Convocatoria convocatoria = convocatoriaRepository.findByNombre(proyecto.getConvocatoria())
                .orElseThrow(() -> new IllegalArgumentException("Convocatoria no encontrada"));

        if (!"equipos".equalsIgnoreCase(convocatoria.getModalidad())) {
            throw new IllegalStateException("La convocatoria no permite equipos");
        }

        if (equipo.getIntegrantes() > convocatoria.getMaximoIntegrantes()) {
            throw new IllegalStateException("El equipo excede el número máximo de integrantes permitido");
        }

        proyecto.setEquipo(equipo);
        proyectoRepository.save(proyecto);

        return equipo;
    }

}
