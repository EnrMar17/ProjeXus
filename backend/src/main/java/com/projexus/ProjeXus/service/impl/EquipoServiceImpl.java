package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.repository.EquipoRepository;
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
}

