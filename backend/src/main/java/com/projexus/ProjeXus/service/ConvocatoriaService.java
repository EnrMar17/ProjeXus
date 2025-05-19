package com.projexus.ProjeXus.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import lombok.RequiredArgsConstructor;

import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.RubricaRepository;
import com.projexus.ProjeXus.dto.CrearConvocatoriaDTO;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Rubrica;
import com.projexus.ProjeXus.model.FaseTipo;
import com.projexus.ProjeXus.repository.FaseRepository;
import com.projexus.ProjeXus.repository.FaseTipoRepository;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ConvocatoriaService {

    @Autowired
    private FaseTipoRepository faseTipoRepository;
    @Autowired
    private FaseRepository faseRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final SupabaseStorageService storageService;
    private final RubricaRepository rubricaRepository;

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

        // ✅ Actualizar la rúbrica si se proporciona
        if (dto.getRubricaId() != null) {
            Rubrica rubrica = rubricaRepository.findById(dto.getRubricaId())
                    .orElseThrow(() -> new RuntimeException("Rúbrica no encontrada"));
            convocatoria.setRubrica(rubrica);
        }

        // Si se sube un nuevo archivo PDF, actualízalo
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

        convocatoriaRepository.save(convocatoria);
    }
}
