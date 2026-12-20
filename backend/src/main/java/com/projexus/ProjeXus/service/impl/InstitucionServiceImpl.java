package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.model.Institucion;
import com.projexus.ProjeXus.repository.InstitucionRepository;
import com.projexus.ProjeXus.service.InstitucionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InstitucionServiceImpl implements InstitucionService {

    private final InstitucionRepository institucionRepository;

    @Override
    public List<Institucion> obtenerTodas() {
        return institucionRepository.findAll();
    }

    @Override
    public List<com.projexus.ProjeXus.dto.InstitucionResumenDTO> obtenerResumen() {
        return institucionRepository.findResumen();
    }

    @Override
    public Institucion guardar(Institucion institucion) {
        return institucionRepository.save(institucion);
    }

    @Override
    public void eliminar(Integer id) {
        institucionRepository.deleteById(id);
    }
}
