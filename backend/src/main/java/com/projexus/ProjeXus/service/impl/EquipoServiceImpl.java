package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.EquipoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.EquipoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EquipoServiceImpl implements EquipoService {

    @Autowired
    private EquipoRepository equipoRepository;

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
        if (usuarioOpt.isEmpty()) return false;

        Usuario usuario = usuarioOpt.get();

        // Validar si ya está en un equipo
        if (usuario.getEquipo() != null) return false;

        // Validar límite de integrantes
        long integrantesActuales = usuarioRepository.countByEquipoId(equipo.getId());
        if (integrantesActuales >= equipo.getIntegrantes()) return false;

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

}

