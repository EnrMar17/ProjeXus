package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.CrearProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDetalleDTO;
import com.projexus.ProjeXus.model.Proyecto;
import java.util.List;
import java.util.Map;

public interface ProyectoService {
    List<Proyecto> obtenerPorCorreo(String correo);

    Proyecto guardar(Proyecto proyecto);

    void eliminar(Integer id);

    Proyecto obtenerPorId(Integer id);

    Proyecto crearProyectoDesdeDTO(CrearProyectoDTO dto);

    List<ProyectoDTO> obtenerProyectosAsignadosPorInvestigador(Long investigadorId);

    List<ProyectoDTO> listarProyectosDeUsuario(Long usuarioId);

    List<ProyectoDTO> obtenerTodos();

    List<Map<String, Object>> obtenerProyectosPorConvocatoria();

    Map<String, Object> obtenerConvocatoriaMasPopular();

    ProyectoDetalleDTO obtenerDetallePorId(Integer id);

}
