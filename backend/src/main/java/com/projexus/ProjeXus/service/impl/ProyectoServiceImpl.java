package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.dto.CrearProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Fase;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.repository.CambioProyectoRepository;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.FaseRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.service.ActividadRecienteService;
import com.projexus.ProjeXus.service.ProyectoService;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProyectoServiceImpl implements ProyectoService {

    private final ProyectoRepository proyectoRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final FaseRepository faseRepository;

    @Autowired
    private ActividadRecienteService actividadRecienteService;

    @Override
    public Proyecto crearProyectoDesdeDTO(CrearProyectoDTO dto) {
        Convocatoria convocatoria = convocatoriaRepository.findById(dto.getConvocatoriaId())
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));

        Fase fase = faseRepository.findByConvocatoriaId(convocatoria.getId())
                .orElseThrow(() -> new RuntimeException("No hay fase registrada para esta convocatoria"));

        Proyecto proyecto = new Proyecto();
        proyecto.setTitulo(dto.getTitulo());
        proyecto.setCategoria(dto.getCategoria());
        proyecto.setImpacto(dto.getImpacto());
        proyecto.setResumen(dto.getResumen());
        proyecto.setPalabrasClave(dto.getPalabrasClave());
        proyecto.setPresupuesto(dto.getPresupuesto());
        proyecto.setMetodologia(dto.getMetodologia());
        proyecto.setImpacto_social(dto.getImpacto_social());
        proyecto.setInstitucion(dto.getInstitucion());
        proyecto.setArea_conocimiento(dto.getArea_conocimiento());
        proyecto.setFechaRegistro(dto.getFechaRegistro());
        proyecto.setCorreo(""); // puedes completarlo desde el contexto del usuario si aplica

       proyecto.setConvocatoria(convocatoria); // ✅ correcto // solo si estás guardando el nombre
        proyecto.setFase(fase); // ✅ asignación automática de la fase

        actividadRecienteService.registrarActividad(
                "Sistema",
                "Se creó un nuevo proyecto titulado: " + proyecto.getTitulo());

        return proyectoRepository.save(proyecto);
    }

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

    public List<ProyectoDTO> obtenerProyectosAsignadosPorInvestigador(Long usuarioId) {
    List<Proyecto> proyectos = proyectoRepository.findProyectosAsignadosPorInvestigador(usuarioId);

    return proyectos.stream().map(p -> {
        ProyectoDTO dto = new ProyectoDTO();
        dto.setId(p.getId());
        dto.setTitulo(p.getTitulo());
        dto.setResumen(p.getResumen());
        dto.setCategoria(p.getCategoria());
        dto.setImpacto(p.getImpacto());
        dto.setEquipoId(p.getEquipo() != null ? p.getEquipo().getId() : null);
        dto.setInstitucion(p.getInstitucion());
        dto.setEstado(p.getEstado());
        dto.setFechaRegistro(p.getFechaRegistro());
        dto.setPalabrasClave(p.getPalabrasClave());
        dto.setConvocatoria(p.getConvocatoria() != null ? p.getConvocatoria().getNombre() : null);
        dto.setConvocatoriaId(p.getConvocatoria() != null ? p.getConvocatoria().getId() : null);
        dto.setAreaConocimiento(p.getArea_conocimiento());
        dto.setMetodologia(p.getMetodologia());
        dto.setImpactoSocial(p.getImpacto_social());
        return dto;
    }).collect(Collectors.toList());
}

}
