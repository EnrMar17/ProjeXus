package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.CrearProyectoDTO;
import com.projexus.ProjeXus.model.Proyecto;
import java.util.List;

public interface ProyectoService {
    List<Proyecto> obtenerPorCorreo(String correo);
    List<Proyecto> obtenerTodos();
    Proyecto guardar(Proyecto proyecto);
    void eliminar(Integer id);
    Proyecto obtenerPorId(Integer id);
    Proyecto crearProyectoDesdeDTO(CrearProyectoDTO dto);
    List<Proyecto> obtenerProyectosAsignadosPorInvestigador(Long investigadorId);
    List<Proyecto> buscarPorCorreo(String correo);
    
    
}



