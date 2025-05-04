package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.repository.CambioProyectoRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.service.ProyectoService;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;


@Service
@RequiredArgsConstructor
public class ProyectoServiceImpl implements ProyectoService {

    private final ProyectoRepository proyectoRepository;

    @Override
    public List<Proyecto> obtenerTodos() {
        return proyectoRepository.findAll();
    }

    @Override
    public List<Proyecto> obtenerPorCorreo(String correo) {
        return proyectoRepository.findByCorreo(correo);
    }

    @Override
    public void eliminar(Integer id) {
        proyectoRepository.deleteById(id);
    }

    @Autowired
    private CambioProyectoRepository cambioRepo;

    @Override
    public Proyecto guardar(Proyecto proyecto) {
        if (proyecto.getId() != null) {
            Proyecto original = proyectoRepository.findById(proyecto.getId()).orElse(null);
            if (original != null) {
                registrarCambios(original, proyecto);
            }
        }
        return proyectoRepository.save(proyecto);
    }

    private void registrarCambios(Proyecto original, Proyecto nuevo) {
        List<CambioProyecto> cambios = new ArrayList<>();

        if (!Objects.equals(original.getTitulo(), nuevo.getTitulo())) {
            cambios.add(nuevoCambio("titulo", original.getTitulo(), nuevo.getTitulo(), original));
        }
        if (!Objects.equals(original.getResumen(), nuevo.getResumen())) {
            cambios.add(nuevoCambio("resumen", original.getResumen(), nuevo.getResumen(), original));
        }
        // Repite esto para otros campos...

        cambioRepo.saveAll(cambios);
    }

    private CambioProyecto nuevoCambio(String campo, String antes, String despues, Proyecto proyecto) {
        CambioProyecto cambio = new CambioProyecto();
        cambio.setCampoModificado(campo);
        cambio.setValorAnterior(antes);
        cambio.setValorNuevo(despues);
        cambio.setFechaCambio(LocalDateTime.now());
        cambio.setProyecto(proyecto);
        return cambio;
    }

    @Override
    public Proyecto obtenerPorId(Integer id) {
        return proyectoRepository.findById(id).orElseThrow(() -> new RuntimeException("Proyecto no encontrado"));
    }

}
