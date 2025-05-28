package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.ActividadReciente;
import com.projexus.ProjeXus.repository.ActividadRecienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ActividadRecienteService {

    @Autowired
    private ActividadRecienteRepository actividadRecienteRepository;

    // Obtiene las últimas N actividades recientes, ordenadas por fecha descendente
    public List<ActividadReciente> getUltimasActividades(int limite) {
        // Este método asume que tienes implementado findTopNByOrderByFechaDesc() en tu
        // repo.
        return actividadRecienteRepository.findTopNByOrderByFechaDesc(limite);
    }

    // Alternativamente, si usas findTop10ByOrderByFechaDesc(), pon límite fijo
    public List<ActividadReciente> getUltimasActividades() {
        return actividadRecienteRepository.findTop10ByOrderByFechaDesc();
    }

    // Para registrar una nueva actividad
    public void registrarActividad(String usuario, String accion) {
        ActividadReciente actividad = new ActividadReciente();
        actividad.setUsuario(usuario);
        actividad.setAccion(accion);
        actividad.setFecha(java.time.LocalDateTime.now());
        actividadRecienteRepository.save(actividad);
    }
}
