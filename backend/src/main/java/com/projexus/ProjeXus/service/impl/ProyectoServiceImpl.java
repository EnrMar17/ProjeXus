package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.dto.CrearProyectoDTO;
import com.projexus.ProjeXus.dto.IntegranteDTO;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.dto.ProyectoDetalleDTO;
import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.EquipoIntegrante;
import com.projexus.ProjeXus.model.Fase;
import com.projexus.ProjeXus.model.FaseTipo;
import com.projexus.ProjeXus.model.InscripcionProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.CambioProyectoRepository;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.EquipoIntegranteRepository;
import com.projexus.ProjeXus.repository.FaseRepository;
import com.projexus.ProjeXus.repository.FaseTipoRepository;
import com.projexus.ProjeXus.repository.ProyectoRepository;
import com.projexus.ProjeXus.service.ActividadRecienteService;
import com.projexus.ProjeXus.service.EquipoService;
import com.projexus.ProjeXus.service.ProyectoService;
import com.projexus.ProjeXus.dto.ProyectoDTO;
import com.projexus.ProjeXus.repository.EquipoIntegranteRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.projexus.ProjeXus.repository.InscripcionProyectoRepository;
import com.projexus.ProjeXus.service.InscripcionProyectoService;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.Map;
import java.util.Collections;

@Service
public class ProyectoServiceImpl implements ProyectoService {

    private final ProyectoRepository proyectoRepository;
    private final CambioProyectoRepository cambioRepo;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final FaseRepository faseRepository;
    @Autowired
    private InscripcionProyectoRepository inscripcionProyectoRepository;

    private final ActividadRecienteService actividadRecienteService;

    @Autowired
    private EquipoIntegranteRepository equipoIntegranteRepository;

    @Autowired
    private FaseTipoRepository faseTipoRepository;

    public ProyectoServiceImpl(
            ProyectoRepository proyectoRepository,
            CambioProyectoRepository cambioRepo,
            ConvocatoriaRepository convocatoriaRepository,
            FaseRepository faseRepository,
            ActividadRecienteService actividadRecienteService) {
        this.proyectoRepository = proyectoRepository;
        this.cambioRepo = cambioRepo;
        this.convocatoriaRepository = convocatoriaRepository;
        this.faseRepository = faseRepository;
        this.actividadRecienteService = actividadRecienteService;
    }

    @Override
    public Proyecto crearProyectoDesdeDTO(CrearProyectoDTO dto) {
        Convocatoria convocatoria = convocatoriaRepository.findById(dto.getConvocatoriaId())
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));

        // Buscar FaseTipo como entidad si viene el id:
        FaseTipo faseTipo = null;
        if (dto.getFaseTipoId() != null) {
            faseTipo = faseTipoRepository.findById(dto.getFaseTipoId())
                    .orElseThrow(() -> new RuntimeException("FaseTipo no encontrada"));
        }

        Proyecto proyecto = new Proyecto();
        proyecto.setTitulo(dto.getTitulo());
        proyecto.setCategoria(dto.getCategoria());
        proyecto.setImpacto(dto.getImpacto());
        proyecto.setResumen(dto.getResumen());
        proyecto.setPalabrasClave(dto.getPalabrasClave());
        proyecto.setPresupuesto(dto.getPresupuesto());
        proyecto.setMetodologia(dto.getMetodologia());
        proyecto.setImpacto_social(dto.getImpactoSocial());
        proyecto.setInstitucion(dto.getInstitucion());
        proyecto.setArea_conocimiento(dto.getArea_conocimiento());
        proyecto.setFechaRegistro(dto.getFechaRegistro());
        proyecto.setCorreo(dto.getCorreo() != null ? dto.getCorreo() : "");
        proyecto.setDocumentos(dto.getDocumentoPdfUrl());
        proyecto.setEstado(dto.getEstado());
        proyecto.setEvaluacionesRealizadas(
                dto.getEvaluacionesRealizadas() != null ? dto.getEvaluacionesRealizadas() : 0);
        proyecto.setConvocatoria(convocatoria);
        proyecto.setFaseTipo(faseTipo); // <--- Aquí ahora es la entidad, no el id

        actividadRecienteService.registrarActividad(
                "Sistema",
                "Se creó un nuevo proyecto titulado: " + proyecto.getTitulo());

        return proyectoRepository.save(proyecto);
    }

    @Override
    public List<ProyectoDTO> obtenerTodos() {
        return proyectoRepository.findAll()
                .stream()
                .map(ProyectoDTO::new) // Usa el constructor
                .collect(Collectors.toList());
    }

    @Override
    public List<Proyecto> obtenerPorCorreo(String correo) {
        return proyectoRepository.findByCorreo(correo);
    }

    @Override
    public void eliminar(Integer id) {
        proyectoRepository.deleteById(id);
    }

    @Override
    public Map<String, Object> obtenerConvocatoriaMasPopular() {
        List<Object[]> resultados = proyectoRepository.contarProyectosPorConvocatoria();

        if (resultados.isEmpty()) {
            return Collections.emptyMap();
        }

        Object[] fila = resultados.get(0); // El primero es el más popular si están ordenados
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("convocatoria", fila[0]);
        respuesta.put("cantidad", fila[1]);
        return respuesta;
    }

    @Override
    public List<Map<String, Object>> obtenerProyectosPorConvocatoria() {
        List<Object[]> resultados = proyectoRepository.contarProyectosPorConvocatoria();
        List<Map<String, Object>> respuesta = new ArrayList<>();

        for (Object[] fila : resultados) {
            Map<String, Object> mapa = new HashMap<>();
            mapa.put("convocatoria", fila[0]);
            mapa.put("cantidad", fila[1]);
            respuesta.add(mapa);
        }

        return respuesta;
    }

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

    @Override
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
            dto.setCalificacionRegional(p.getCalificacionRegional());
            dto.setCalificacionEstatal(p.getCalificacionEstatal());
            dto.setCalificacionNacional(p.getCalificacionNacional());

            // 🔽 NUEVO: Obtener modalidad desde convocatoria
            String modalidad = p.getConvocatoria() != null ? p.getConvocatoria().getModalidad() : "EQUIPO";
            dto.setModalidad(modalidad);

            if ("EQUIPOS".equalsIgnoreCase(modalidad)) {
                if (p.getEquipo() != null) {
                    Long equipoId = p.getEquipo().getId();
                    List<EquipoIntegrante> integrantes = equipoIntegranteRepository.findByEquipoId(equipoId)
                            .stream()
                            .filter(i -> "ACTIVO".equalsIgnoreCase(i.getStatus()))
                            .collect(Collectors.toList());

                    dto.setIntegrantes(integrantes.size());

                    integrantes.stream()
                            .filter(i -> "LIDER".equalsIgnoreCase(i.getRol()))
                            .findFirst()
                            .ifPresent(lider -> {
                                Usuario u = lider.getUsuario();
                                if (u != null) {
                                    dto.setLider(u.getNombres() + " " + u.getApellidoPaterno());
                                }
                            });
                }
            } else if ("INDIVIDUAL".equalsIgnoreCase(modalidad)) {
                List<InscripcionProyecto> inscripciones = inscripcionProyectoRepository
                        .findByProyectoId(p.getId().longValue());
                dto.setIntegrantes(inscripciones.size());

                if (!inscripciones.isEmpty()) {
                    Usuario u = inscripciones.get(0).getUsuario();
                    dto.setLider(u.getNombres() + " " + u.getApellidoPaterno());
                }
            }

            return dto;
        }).collect(Collectors.toList());
    }

    @Override
    public List<ProyectoDTO> listarProyectosDeUsuario(Long usuarioId) {
        // 1. Trae todas las inscripciones del usuario
        List<InscripcionProyecto> inscripciones = inscripcionProyectoRepository.findByUsuario_Id(usuarioId);

        // 2. De cada inscripción, trae el proyecto y haz el mapping a DTO
        return inscripciones.stream()
                .map(insc -> {
                    Proyecto p = insc.getProyecto();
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

                    dto.setCalificacionRegional(p.getCalificacionRegional());
                    dto.setCalificacionEstatal(p.getCalificacionEstatal());
                    dto.setCalificacionNacional(p.getCalificacionNacional());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public ProyectoDetalleDTO obtenerDetallePorId(Integer id) {
        Proyecto proyecto = proyectoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proyecto no encontrado"));
        return new ProyectoDetalleDTO(proyecto);
    }

}
