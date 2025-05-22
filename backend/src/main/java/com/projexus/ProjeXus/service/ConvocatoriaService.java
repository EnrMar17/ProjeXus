package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.CrearConvocatoriaDTO;
import com.projexus.ProjeXus.model.*;
import com.projexus.ProjeXus.repository.*;
import com.projexus.ProjeXus.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Service
public class ConvocatoriaService {

    @Autowired private FaseTipoRepository faseTipoRepository;
    @Autowired private FaseRepository faseRepository;
    @Autowired private ConvocatoriaRepository convocatoriaRepository;
    @Autowired private SupabaseStorageService storageService;
    @Autowired private RubricaRepository rubricaRepository;

    @Autowired private ConvocatoriaInvestigadorRepository relacionRepo;
    @Autowired private InvestigadorRepository investigadorRepo;

    public void crearConvocatoria(CrearConvocatoriaDTO dto, MultipartFile archivo) throws IOException {
        if (dto.getFechaCierreOficial().isBefore(dto.getFechaPublicacion())) {
            throw new IllegalArgumentException("La fecha de cierre oficial debe ser posterior a la publicación.");
        }

        String urlPdf;
        try {
            urlPdf = storageService.subirArchivo(archivo, "convocatorias-pdf");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("La subida del archivo fue interrumpida", e);
        }

        Convocatoria convocatoria = new Convocatoria();
        convocatoria.setNombre(dto.getNombre());
        convocatoria.setDescripcion(dto.getDescripcion());
        convocatoria.setModalidad(dto.getModalidad());
        convocatoria.setRequisitos(dto.getRequisitos());
        convocatoria.setDocumentosRequeridos(dto.getDocumentosRequeridos());
        convocatoria.setRestriccionesParticipacion(dto.getRestriccionesParticipacion());
        convocatoria.setEstado(dto.getEstado());
        convocatoria.setCorreoContacto(dto.getCorreoContacto());
        convocatoria.setTelefonoContacto(dto.getTelefonoContacto());
        convocatoria.setAnioEdicion(dto.getAnioEdicion());
        convocatoria.setEmisor(dto.getEmisor());
        convocatoria.setFechaPublicacion(dto.getFechaPublicacion());
        convocatoria.setFechaAperturaRegistro(dto.getFechaAperturaRegistro());
        convocatoria.setFechaCierreRegistro(dto.getFechaCierreRegistro());
        convocatoria.setFechaInicioFase(dto.getFechaInicioFase());
        convocatoria.setFechaCierreFase(dto.getFechaCierreFase());
        convocatoria.setFechaInicioEvaluacion(dto.getFechaInicioEvaluacion());
        convocatoria.setFechaCierreEvaluacion(dto.getFechaCierreEvaluacion());
        convocatoria.setFechaPublicacionResultados(dto.getFechaPublicacionResultados());
        convocatoria.setFechaCierreOficial(dto.getFechaCierreOficial());
        convocatoria.setMaximoIntegrantes(dto.getMaximoIntegrantes());
        convocatoria.setMaximoJueces(dto.getMaximoJueces());
        convocatoria.setAclaracionesModalidad(dto.getAclaracionesModalidad());
        convocatoria.setArchivoPdfUrl(urlPdf);
        convocatoria.setArea(dto.getArea());
        convocatoria.setPermiteEquipos("equipos".equalsIgnoreCase(dto.getModalidad()));

        if (dto.getRubricaId() != null) {
            Rubrica rubrica = rubricaRepository.findById(dto.getRubricaId())
                .orElseThrow(() -> new RuntimeException("Rúbrica no encontrada"));
            convocatoria.setRubrica(rubrica);
        }
        if (dto.getFaseTipoId() != null) {
            FaseTipo faseTipo = faseTipoRepository.findById(dto.getFaseTipoId())
                    .orElseThrow(() -> new RuntimeException("FaseTipo no encontrado"));

            convocatoria.setFaseTipoId(dto.getFaseTipoId());
            convocatoria.setFaseNombre(faseTipo.getNombre());
        }

        convocatoriaRepository.save(convocatoria);
    }

    public List<Convocatoria> obtenerTodas() {
        return convocatoriaRepository.findAll();
    }

    public boolean eliminarPorId(Long id) {
        if (!convocatoriaRepository.existsById(id)) {
            return false;
        }
        convocatoriaRepository.deleteById(id);
        return true;
    }

    public void actualizarConvocatoria(Long id, CrearConvocatoriaDTO dto, MultipartFile archivo)
            throws IOException {
        if (dto.getFechaCierreOficial().isBefore(dto.getFechaPublicacion())) {
            throw new IllegalArgumentException("La fecha de cierre oficial debe ser posterior a la publicación.");
        }

        Convocatoria convocatoria = convocatoriaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));

        if (dto.getRubricaId() != null) {
            Rubrica rubrica = rubricaRepository.findById(dto.getRubricaId())
                    .orElseThrow(() -> new RuntimeException("Rúbrica no encontrada"));
            convocatoria.setRubrica(rubrica);
        }

        if (archivo != null && !archivo.isEmpty()) {
            try {
                String urlPdf = storageService.subirArchivo(archivo, "convocatorias-pdf");
                convocatoria.setArchivoPdfUrl(urlPdf);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new RuntimeException("La subida del archivo fue interrumpida", e);
            }
        }

        if (dto.getFaseTipoId() != null) {
            FaseTipo faseTipo = faseTipoRepository.findById(dto.getFaseTipoId())
                    .orElseThrow(() -> new RuntimeException("FaseTipo no encontrado"));
            convocatoria.setFaseTipoId(dto.getFaseTipoId());
            convocatoria.setFaseNombre(faseTipo.getNombre());
        }

        convocatoria.setNombre(dto.getNombre());
        convocatoria.setDescripcion(dto.getDescripcion());
        convocatoria.setModalidad(dto.getModalidad());
        convocatoria.setRequisitos(dto.getRequisitos());
        convocatoria.setDocumentosRequeridos(dto.getDocumentosRequeridos());
        convocatoria.setRestriccionesParticipacion(dto.getRestriccionesParticipacion());
        convocatoria.setEstado(dto.getEstado());
        convocatoria.setCorreoContacto(dto.getCorreoContacto());
        convocatoria.setTelefonoContacto(dto.getTelefonoContacto());
        convocatoria.setAnioEdicion(dto.getAnioEdicion());
        convocatoria.setEmisor(dto.getEmisor());
        convocatoria.setFechaPublicacion(dto.getFechaPublicacion());
        convocatoria.setFechaAperturaRegistro(dto.getFechaAperturaRegistro());
        convocatoria.setFechaCierreRegistro(dto.getFechaCierreRegistro());
        convocatoria.setFechaInicioFase(dto.getFechaInicioFase());
        convocatoria.setFechaCierreFase(dto.getFechaCierreFase());
        convocatoria.setFechaInicioEvaluacion(dto.getFechaInicioEvaluacion());
        convocatoria.setFechaCierreEvaluacion(dto.getFechaCierreEvaluacion());
        convocatoria.setFechaPublicacionResultados(dto.getFechaPublicacionResultados());
        convocatoria.setFechaCierreOficial(dto.getFechaCierreOficial());
        convocatoria.setMaximoIntegrantes(dto.getMaximoIntegrantes());
        convocatoria.setMaximoJueces(dto.getMaximoJueces());
        convocatoria.setAclaracionesModalidad(dto.getAclaracionesModalidad());
        convocatoria.setPermiteEquipos("equipos".equalsIgnoreCase(dto.getModalidad()));
        convocatoria.setArea(dto.getArea());

        convocatoriaRepository.save(convocatoria);
    }

    public boolean registrarJuezConRelacion(Long convocatoriaId, Long investigadorId) {
        Optional<Convocatoria> optConvocatoria = convocatoriaRepository.findById(convocatoriaId);
        Optional<Investigador> optInvestigador = investigadorRepo.findById(investigadorId);

        if (optConvocatoria.isEmpty() || optInvestigador.isEmpty()) return false;

        Convocatoria convocatoria = optConvocatoria.get();
        Investigador investigador = optInvestigador.get();

        if (relacionRepo.existsByConvocatoriaAndInvestigador(convocatoria, investigador)) {
            return false; // Ya inscrito
        }

        if (convocatoria.getJuecesRegistrados() >= convocatoria.getMaximoJueces()) {
            return false; // Límite alcanzado
        }

        ConvocatoriaInvestigador relacion = new ConvocatoriaInvestigador();
        relacion.setConvocatoria(convocatoria);
        relacion.setInvestigador(investigador);
        relacion.setFechaRegistro(new Timestamp(System.currentTimeMillis()));

        relacionRepo.save(relacion);

        convocatoria.setJuecesRegistrados(convocatoria.getJuecesRegistrados() + 1);

        if (convocatoria.getJuecesRegistrados() >= convocatoria.getMaximoJueces()) {
            convocatoria.setEstado("Cerrada");
        }

        convocatoriaRepository.save(convocatoria);
        return true;
    }
}
