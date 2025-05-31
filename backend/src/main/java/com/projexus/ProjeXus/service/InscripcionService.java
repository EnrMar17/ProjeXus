package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.InscripcionConvocatoria;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InscripcionConvocatoriaRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class InscripcionService {

    private final InscripcionConvocatoriaRepository repo;
    private final UsuarioRepository usuarioRepo;
    private final ConvocatoriaRepository convocatoriaRepo;

    public InscripcionService(InscripcionConvocatoriaRepository repo, UsuarioRepository usuarioRepo,
            ConvocatoriaRepository convocatoriaRepo) {
        this.repo = repo;
        this.usuarioRepo = usuarioRepo;
        this.convocatoriaRepo = convocatoriaRepo;
    }

    @Transactional
    public void inscribir(Long usuarioId, Long convocatoriaId) {
        if (repo.existsByUsuarioIdAndConvocatoriaId(usuarioId, convocatoriaId)) {
            throw new IllegalStateException("Ya estás inscrito en esta convocatoria.");
        }

        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

        Convocatoria convocatoria = convocatoriaRepo.findById(convocatoriaId)
                .orElseThrow(() -> new EntityNotFoundException("Convocatoria no encontrada"));

        LocalDate hoy = LocalDate.now();
        if (convocatoria.getFechaAperturaRegistro().isAfter(hoy) ||
                convocatoria.getFechaCierreRegistro().isBefore(hoy)) {
            throw new IllegalStateException("Fuera del periodo de inscripción.");
        }

        InscripcionConvocatoria inscripcion = new InscripcionConvocatoria();
        inscripcion.setUsuario(usuario);
        inscripcion.setConvocatoria(convocatoria);

        repo.save(inscripcion);
    }

    public long contarInscritos(Long convocatoriaId) {
        return repo.countByConvocatoriaId(convocatoriaId);
    }

    public List<Convocatoria> convocatoriasDeUsuario(Long usuarioId) {
        return repo.findByUsuarioId(usuarioId).stream()
                .map(InscripcionConvocatoria::getConvocatoria)
                .collect(Collectors.toList());
    }

    public boolean estaInscrito(String correo, Long convocatoriaId) {
        Usuario usuario = usuarioRepo.findByCorreo(correo);
        if (usuario == null) {
            return false;
        }
        return repo.existsByUsuarioIdAndConvocatoriaId(usuario.getId(), convocatoriaId);
    }

    @Transactional
    public void eliminarInscripcion(String correo, Long convocatoriaId) {
        Usuario usuario = usuarioRepo.findByCorreo(correo);
        if (usuario == null) {
            throw new EntityNotFoundException("Usuario no encontrado");
        }

        List<InscripcionConvocatoria> inscripciones = repo.findByUsuarioId(usuario.getId());

        inscripciones.stream()
                .filter(inscripcion -> inscripcion.getConvocatoria().getId().equals(convocatoriaId))
                .findFirst()
                .ifPresent(repo::delete);
    }

    @Transactional
    public void inscribirUsuarioAConvocatoriaSeguro(Long usuarioId, Long convocatoriaId) {
        if (repo.existsByUsuarioIdAndConvocatoriaId(usuarioId, convocatoriaId)) {
            // Ya está inscrito, no hacemos nada
            return;
        }

        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));

        Convocatoria convocatoria = convocatoriaRepo.findById(convocatoriaId)
                .orElseThrow(() -> new EntityNotFoundException("Convocatoria no encontrada"));

        LocalDate hoy = LocalDate.now();
        if (convocatoria.getFechaAperturaRegistro().isAfter(hoy) ||
                convocatoria.getFechaCierreRegistro().isBefore(hoy)) {
            // Puedes quitar esta validación si quieres inscribir aunque esté cerrado el
            // periodo
            throw new IllegalStateException("Fuera del periodo de inscripción.");
        }

        InscripcionConvocatoria inscripcion = new InscripcionConvocatoria();
        inscripcion.setUsuario(usuario);
        inscripcion.setConvocatoria(convocatoria);

        repo.save(inscripcion);
    }

    @Transactional
    public void eliminarInscripcionPorUsuarioYConvocatoria(Long usuarioId, Long convocatoriaId) {
        repo.deleteByUsuarioIdAndConvocatoriaId(usuarioId, convocatoriaId);
    }

}
