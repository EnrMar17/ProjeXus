package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.service.ProyectoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProyectoServiceImpl implements ProyectoService {

    private final ProyectoRepository proyectoRepository;

    @Override
    public List<Proyecto> obtenerPorCorreo(String correo) {
        return proyectoRepository.findByCorreo(correo);
    }

    @Override
    public Proyecto guardar(Proyecto proyecto) {
        return proyectoRepository.save(proyecto);
    }

    @Override
    public void eliminar(Integer id) {
        proyectoRepository.deleteById(id);
    }
}
