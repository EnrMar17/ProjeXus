package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.CrearEquipoProyectoDTO;
import com.projexus.ProjeXus.dto.IntegranteDTO;
import com.projexus.ProjeXus.dto.InvitacionIntegranteDTO;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.dto.ProyectoDTO;

import java.util.List;
import java.util.Optional;

public interface EquipoService {
    Equipo guardar(Equipo equipo);

    Optional<Equipo> buscarPorNombre(String nombre);

    List<Equipo> obtenerTodos();

    Optional<Equipo> buscarPorCodInvitacion(String codInvitacion);

    boolean agregarUsuarioAEquipo(Long usuarioId, Long equipoId);

    void eliminarIntegrante(Long equipoId, Long integranteId);

    Equipo crearEquipoParaProyecto(CrearEquipoProyectoDTO dto);

    Equipo asociarEquipoAProyecto(Long proyectoId, Long equipoId);

    void invitarIntegrante(InvitacionIntegranteDTO dto);

    void responderInvitacion(Long equipoId, Long usuarioId, boolean aceptar);

    void expulsarIntegrante(Long equipoId, Long integranteId, Long liderId);

    void transferirLiderazgo(Long equipoId, Long nuevoLiderId, Long actualLiderId);

    void abandonarEquipo(Long equipoId, Long integranteId);

    List<IntegranteDTO> obtenerIntegrantesPorEquipo(Long equipoId);

    ProyectoDTO obtenerProyectoPorEquipo(Long equipoId);
}
