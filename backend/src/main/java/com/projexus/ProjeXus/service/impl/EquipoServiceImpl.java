package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.dto.CrearEquipoProyectoDTO;
import com.projexus.ProjeXus.dto.IntegranteDTO;
import com.projexus.ProjeXus.dto.InvitacionIntegranteDTO;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.model.*;
import com.projexus.ProjeXus.repository.*;
import com.projexus.ProjeXus.service.CorreoService;
import com.projexus.ProjeXus.service.EquipoService;
import com.projexus.ProjeXus.service.InscripcionProyectoService;
import com.projexus.ProjeXus.service.InscripcionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EquipoServiceImpl implements EquipoService {

    @Autowired
    private EquipoRepository equipoRepository;
    @Autowired
    private InstitucionRepository institucionRepository;
    @Autowired
    private UsuarioRepository usuarioRepository;
    @Autowired
    private ProyectoRepository proyectoRepository;
    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;
    @Autowired
    private EquipoIntegranteRepository equipoIntegranteRepository;

    @Autowired
    private InscripcionService inscripcionService;

    @Autowired
    private CorreoService correoService;

    @Autowired
    private InscripcionProyectoService inscripcionProyectoService;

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

    // ---------------------------
    // Lógica para crear equipo asociado a proyecto, usando DTO
    // ---------------------------
    @Transactional
    @Override
    public Equipo crearEquipoParaProyecto(CrearEquipoProyectoDTO dto) {
        // 1. Validar proyecto si corresponde
        Proyecto proyecto = null;
        if (dto.getProyectoId() != null) {
            proyecto = proyectoRepository.findById(dto.getProyectoId())
                    .orElseThrow(() -> new IllegalArgumentException("Proyecto no encontrado"));
            if (proyecto.getEquipo() != null) {
                throw new IllegalStateException("Este proyecto ya tiene un equipo asociado");
            }
            Convocatoria convocatoria = proyecto.getConvocatoria();
            if (!"equipos".equalsIgnoreCase(convocatoria.getModalidad())) {
                throw new IllegalStateException("La convocatoria no permite equipos");
            }
        }

        // 2. Validar que el usuario no tenga equipo en este proyecto
        Long usuarioId = dto.getUsuarioId();
        if (usuarioId != null && dto.getProyectoId() != null) {
            boolean yaTieneEquipo = equipoIntegranteRepository
                    .findByUsuarioIdAndProyectoId(usuarioId.intValue(), dto.getProyectoId().intValue())
                    .stream()
                    .anyMatch(ei -> "ACTIVO".equalsIgnoreCase(ei.getStatus()));
            if (yaTieneEquipo) {
                throw new IllegalStateException("El usuario ya pertenece a un equipo en este proyecto.");
            }
        }

        // 3. Crear equipo
        Equipo equipo = new Equipo();
        equipo.setNombre(dto.getNombreEquipo());

        Usuario lider = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        equipo.setLider(lider);

        Institucion institucion = institucionRepository.findById(dto.getInstitucionId())
                .orElseThrow(() -> new IllegalArgumentException("Institución no encontrada"));
        equipo.setInstitucion(institucion);

        equipo.setArea(dto.getArea());
        equipo.setActivo(true);
        equipo.setFechaCreacion(LocalDateTime.now());
        equipo.setCodInvitacion(java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase());

        // Asocia convocatoria si se manda
        if (dto.getConvocatoriaId() != null) {
            Convocatoria convocatoria = convocatoriaRepository.findById(dto.getConvocatoriaId())
                    .orElseThrow(() -> new IllegalArgumentException("Convocatoria no encontrada"));
            equipo.setConvocatoria(convocatoria);
        }

        // Asocia al proyecto si aplica
        if (proyecto != null) {
            equipo.setProyecto(proyecto);
        }

        equipoRepository.save(equipo);

        // 4. Agrega líder como integrante (rol = LIDER)
        EquipoIntegranteId id = new EquipoIntegranteId(equipo.getId(), usuarioId);

        EquipoIntegrante integrante = new EquipoIntegrante();
        integrante.setId(id);
        integrante.setEquipo(equipo);
        integrante.setUsuario(lider);
        integrante.setRol("LIDER");
        integrante.setStatus("ACTIVO");
        integrante.setFechaInvitacion(LocalDateTime.now());
        integrante.setFechaUnion(LocalDateTime.now());
        equipoIntegranteRepository.save(integrante);

        // 5. Si hay proyecto, actualizar también el campo equipo en proyecto
        if (proyecto != null) {
            proyecto.setEquipo(equipo);
            proyectoRepository.save(proyecto);

            // *** INSCRIBIR AL LÍDER EN EL PROYECTO ***
            inscripcionProyectoService.inscribirUsuarioAProyectoSeguro(lider.getId(), proyecto.getId().longValue());
        }

        return equipo;
    }

    // ---------------------------
    // Asociar equipo a proyecto existente
    // ---------------------------
    @Transactional
    @Override
    public Equipo asociarEquipoAProyecto(Long proyectoId, Long equipoId) {
        Proyecto proyecto = proyectoRepository.findById(proyectoId.intValue())
                .orElseThrow(() -> new IllegalArgumentException("Proyecto no encontrado"));

        if (proyecto.getEquipo() != null) {
            throw new IllegalStateException("Este proyecto ya tiene un equipo asociado");
        }

        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        Convocatoria convocatoria = proyecto.getConvocatoria();
        if (!"equipos".equalsIgnoreCase(convocatoria.getModalidad())) {
            throw new IllegalStateException("La convocatoria no permite equipos");
        }

        // Validar número de integrantes máximo
        if (equipoIntegranteRepository.findByEquipoId(equipo.getId().intValue()).size() > convocatoria
                .getMaximoIntegrantes()) {
            throw new IllegalStateException("El equipo excede el número máximo de integrantes permitido");
        }

        proyecto.setEquipo(equipo);
        equipo.setProyecto(proyecto);
        proyectoRepository.save(proyecto);
        equipoRepository.save(equipo);

        return equipo;
    }

    // ---------------------------
    // Eliminar integrante (ahora usando EquipoIntegrante)
    // ---------------------------
    @Override
    public void eliminarIntegrante(Long equipoId, Long integranteId) {
        EquipoIntegranteId id = new EquipoIntegranteId(equipoId, integranteId);

        EquipoIntegrante integrante = equipoIntegranteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Integrante no encontrado en el equipo"));

        if ("LIDER".equalsIgnoreCase(integrante.getRol())) {
            throw new IllegalArgumentException("El líder no puede eliminarse a sí mismo");
        }

        equipoIntegranteRepository.delete(integrante);
    }

    // ---------------------------
    // Agregar usuario a equipo (como miembro)
    // ---------------------------
    @Override
    public boolean agregarUsuarioAEquipo(Long usuarioId, Long equipoId) {
        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        Convocatoria convocatoria = equipo.getConvocatoria();
        if (convocatoria != null && equipo.getIntegrantes().size() >= convocatoria.getMaximoIntegrantes()) {
            throw new IllegalStateException(
                    "El equipo ya alcanzó el máximo de integrantes permitido por la convocatoria.");
        }

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        EquipoIntegranteId id = new EquipoIntegranteId(equipoId, usuarioId);
        if (equipoIntegranteRepository.existsById(id)) {
            return false; // Ya es integrante
        }

        // Validar que no tiene otro equipo en ese proyecto
        if (equipo.getProyecto() != null) {
            boolean yaTieneEquipo = equipoIntegranteRepository
                    .findByUsuarioIdAndProyectoId(usuarioId.intValue(), equipo.getProyecto().getId())
                    .stream()
                    .anyMatch(ei -> "ACTIVO".equalsIgnoreCase(ei.getStatus()));
            if (yaTieneEquipo) {
                return false;
            }
        }

        EquipoIntegrante integrante = new EquipoIntegrante();
        integrante.setId(id);
        integrante.setEquipo(equipo);
        integrante.setUsuario(usuario);
        integrante.setRol("MIEMBRO");
        integrante.setStatus("ACTIVO");
        integrante.setFechaInvitacion(LocalDateTime.now());
        integrante.setFechaUnion(LocalDateTime.now());
        equipoIntegranteRepository.save(integrante);

        if (equipo.getConvocatoria() != null) {
            inscripcionService.inscribirUsuarioAConvocatoriaSeguro(usuarioId, equipo.getConvocatoria().getId());
        }

        if (equipo.getProyecto() != null) {
            System.out.println("Intentando inscribir al usuario " + usuarioId + " al proyecto "
                    + equipo.getProyecto().getId());

            inscripcionProyectoService.inscribirUsuarioAProyectoSeguro(usuarioId,
                    equipo.getProyecto().getId().longValue());
        }

        return true;
    }

    @Override
    public void invitarIntegrante(InvitacionIntegranteDTO dto) {
        Equipo equipo = equipoRepository.findById(dto.getEquipoId())
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        EquipoIntegranteId id = new EquipoIntegranteId(dto.getEquipoId(), dto.getUsuarioId());
        if (equipoIntegranteRepository.existsById(id)) {
            throw new IllegalArgumentException("El usuario ya es integrante de este equipo.");
        }

        Proyecto proyecto = equipo.getProyecto();
        if (proyecto != null) {
            boolean yaTieneEquipo = equipoIntegranteRepository
                    .findByUsuarioIdAndProyectoId(dto.getUsuarioId().intValue(), proyecto.getId())
                    .stream()
                    .anyMatch(ei -> "ACTIVO".equalsIgnoreCase(ei.getStatus()));
            if (yaTieneEquipo) {
                throw new IllegalArgumentException("El usuario ya pertenece a un equipo de este proyecto.");
            }
        }

        EquipoIntegrante invitacion = new EquipoIntegrante();
        invitacion.setId(id);
        invitacion.setEquipo(equipo);
        invitacion.setUsuario(usuario);
        invitacion.setRol(dto.getRol() != null ? dto.getRol() : "MIEMBRO");
        invitacion.setStatus("INVITADO");
        invitacion.setFechaInvitacion(java.time.LocalDateTime.now());

        equipoIntegranteRepository.save(invitacion);

        // Enviar correo de invitación si el usuario tiene correo registrado
        if (usuario.getCorreo() != null && !usuario.getCorreo().isEmpty()) {
            String nombreLider = (equipo.getLider() != null)
                    ? equipo.getLider().getNombres() + " " + equipo.getLider().getApellidoPaterno()
                    : null;

            correoService.enviarInvitacionConCodigo(
                    usuario.getCorreo(),
                    equipo.getNombre(),
                    equipo.getCodInvitacion(),
                    nombreLider);
        }
    }

    @Override
    public void responderInvitacion(Long equipoId, Long usuarioId, boolean aceptar) {
        EquipoIntegranteId id = new EquipoIntegranteId(equipoId, usuarioId);
        EquipoIntegrante invitacion = equipoIntegranteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invitación no encontrada"));

        if (!"INVITADO".equalsIgnoreCase(invitacion.getStatus())) {
            throw new IllegalArgumentException("No tienes una invitación pendiente para este equipo.");
        }

        if (aceptar) {
            // Validar que no esté en otro equipo del mismo proyecto
            Equipo equipo = invitacion.getEquipo();
            Proyecto proyecto = equipo.getProyecto();
            Convocatoria convocatoria = equipo.getConvocatoria();
            if (convocatoria != null && equipo.getIntegrantes().size() >= convocatoria.getMaximoIntegrantes()) {
                throw new IllegalStateException(
                        "El equipo ya alcanzó el máximo de integrantes permitido por la convocatoria.");
            }
            if (proyecto != null) {
                boolean yaTieneEquipo = equipoIntegranteRepository
                        .findByUsuarioIdAndProyectoId(usuarioId.intValue(), proyecto.getId())
                        .stream()
                        .anyMatch(ei -> "ACTIVO".equalsIgnoreCase(ei.getStatus()));
                if (yaTieneEquipo) {
                    throw new IllegalArgumentException("Ya eres miembro de un equipo en este proyecto.");
                }
            }
            invitacion.setStatus("ACTIVO");
            invitacion.setFechaUnion(java.time.LocalDateTime.now());
            equipoIntegranteRepository.save(invitacion);

            // ---- INSCRIPCIÓN AUTOMÁTICA A LA CONVOCATORIA ----
            if (equipo.getConvocatoria() != null) {
                inscripcionService.inscribirUsuarioAConvocatoriaSeguro(usuarioId, equipo.getConvocatoria().getId());
            }
            // ---- INSCRIPCIÓN AUTOMÁTICA AL PROYECTO ----
            if (equipo.getProyecto() != null) {
                System.out.println("Intentando inscribir al usuario " + usuarioId + " al proyecto "
                        + equipo.getProyecto().getId());

                inscripcionProyectoService.inscribirUsuarioAProyectoSeguro(usuarioId,
                        equipo.getProyecto().getId().longValue());
            }
        } else {
            invitacion.setStatus("RECHAZADO");
            equipoIntegranteRepository.save(invitacion);
        }
    }

    @Override
    public void expulsarIntegrante(Long equipoId, Long integranteId, Long liderId) {
        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));
        if (!equipo.getLider().getId().equals(liderId)) {
            throw new IllegalArgumentException("Solo el líder puede expulsar integrantes.");
        }
        EquipoIntegranteId id = new EquipoIntegranteId(equipoId, integranteId);
        EquipoIntegrante integrante = equipoIntegranteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Integrante no encontrado"));
        if ("LIDER".equalsIgnoreCase(integrante.getRol())) {
            throw new IllegalArgumentException("No puedes expulsar al líder.");
        }

        // 1. Elimina inscripción al proyecto (si existe)
        if (equipo.getProyecto() != null) {
            inscripcionProyectoService.eliminarInscripcionProyecto(integranteId,
                    equipo.getProyecto().getId().longValue());
        }
        // 2. Elimina inscripción a la convocatoria (si existe)
        if (equipo.getConvocatoria() != null) {
            inscripcionService.eliminarInscripcionPorUsuarioYConvocatoria(integranteId,
                    equipo.getConvocatoria().getId());
        }

        equipoIntegranteRepository.delete(integrante);
    }

    @Override
    public void transferirLiderazgo(Long equipoId, Long nuevoLiderId, Long actualLiderId) {
        System.out.println("Buscando equipo: " + equipoId);
        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipo no encontrado"));

        System.out.println("Lider actual: " + equipo.getLider().getId() + " / Solicitante: " + actualLiderId);
        if (!equipo.getLider().getId().equals(actualLiderId)) {
            throw new IllegalArgumentException("Solo el líder actual puede transferir el liderazgo.");
        }

        System.out.println("Verificando que el nuevo líder (" + nuevoLiderId + ") sea integrante del equipo.");
        EquipoIntegranteId nuevoLiderIntegranteId = new EquipoIntegranteId(equipoId, nuevoLiderId);
        EquipoIntegrante nuevoLiderIntegrante = equipoIntegranteRepository.findById(nuevoLiderIntegranteId)
                .orElseThrow(() -> new IllegalArgumentException("El nuevo líder debe ser integrante del equipo."));
        System.out.println("Status del nuevo líder: " + nuevoLiderIntegrante.getStatus());
        if (!"ACTIVO".equalsIgnoreCase(nuevoLiderIntegrante.getStatus())) {
            throw new IllegalArgumentException("El nuevo líder debe ser un integrante ACTIVO.");
        }

        System.out.println("Actualizando lider del equipo...");
        Usuario nuevoLider = usuarioRepository.findById(nuevoLiderId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        equipo.setLider(nuevoLider);
        equipoRepository.save(equipo);

        System.out.println("Cambiando roles de integrantes...");
        List<EquipoIntegrante> integrantes = equipoIntegranteRepository.findByEquipoId(equipoId.intValue());
        for (EquipoIntegrante ei : integrantes) {
            if (ei.getUsuario().getId().equals(nuevoLiderId)) {
                ei.setRol("LIDER");
            } else if ("LIDER".equalsIgnoreCase(ei.getRol())) {
                ei.setRol("MIEMBRO");
            }
        }
        equipoIntegranteRepository.saveAll(integrantes);
        System.out.println("Transferencia completada.");
    }

    @Transactional
    public void abandonarEquipo(Long equipoId, Long integranteId) {
        EquipoIntegranteId id = new EquipoIntegranteId(equipoId, integranteId);
        EquipoIntegrante integrante = equipoIntegranteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Integrante no encontrado en el equipo"));

        Equipo equipo = integrante.getEquipo();

        if ("LIDER".equalsIgnoreCase(integrante.getRol())) {
            throw new IllegalArgumentException("El líder no puede abandonar el equipo.");
        }

        // Desuscribir de la convocatoria si aplica
        if (equipo.getConvocatoria() != null) {
            inscripcionService.eliminarInscripcion(integrante.getUsuario().getCorreo(),
                    equipo.getConvocatoria().getId());
        }
        // Desuscribir del proyecto si aplica
        if (equipo.getProyecto() != null) {
            inscripcionProyectoService.eliminarInscripcionProyecto(integrante.getUsuario().getId(),
                    equipo.getProyecto().getId().longValue());
        }

        equipoIntegranteRepository.delete(integrante);
    }

    @Override
    public List<IntegranteDTO> obtenerIntegrantesPorEquipo(Long equipoId) {
        List<EquipoIntegrante> relaciones = equipoIntegranteRepository.findByEquipoId(equipoId);
        return relaciones.stream().map(rel -> {
            Usuario usuario = rel.getUsuario();
            String nombre = usuario.getNombres() + " " + usuario.getApellidoPaterno() + " "
                    + usuario.getApellidoMaterno();
            return new IntegranteDTO(
                    usuario.getId(),
                    nombre,
                    usuario.getCorreo(),
                    rel.getRol(),
                    usuario.getImagenUrl());
        }).collect(Collectors.toList());
    }

    public ProyectoDTO obtenerProyectoPorEquipo(Long equipoId) {
        Equipo equipo = equipoRepository.findById(equipoId)
                .orElseThrow(() -> new RuntimeException("Equipo no encontrado"));
        Proyecto proyecto = equipo.getProyecto();
        if (proyecto == null)
            return null;
        return new ProyectoDTO(proyecto);
    }

}
