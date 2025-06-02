package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.InvestigadorRevisionDTO;
import com.projexus.ProjeXus.dto.DocumentoInvestigadorDTO;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.DocumentoInvestigador;
import com.projexus.ProjeXus.model.DocumentoUsuario;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.InvestigadorRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.repository.DocumentoInvestigadorRepository;
import com.projexus.ProjeXus.repository.DocumentoUsuarioRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.List;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvestigadorService {

    private final InvestigadorRepository investigadorRepository;
    private final DocumentoInvestigadorRepository documentoInvestigadorRepository;
    private final UsuarioRepository usuarioRepository;
    private final DocumentoUsuarioRepository documentoUsuarioRepository;

    /**
     * Obtiene la lista de investigadores pendientes de validación, cada uno con sus
     * documentos.
     */
    public List<InvestigadorRevisionDTO> obtenerInvestigadoresPendientes() {
        List<Investigador> investigadores = investigadorRepository.findByEstatusValidacionFalse();
        List<InvestigadorRevisionDTO> resultado = new ArrayList<>();

        for (Investigador inv : investigadores) {
            Usuario usuario = inv.getUsuario();

            // Documentos académicos
            List<DocumentoInvestigador> docs = documentoInvestigadorRepository.findByInvestigadorId(usuario.getId());
            List<DocumentoInvestigadorDTO> docsDTO = new ArrayList<>();
            for (DocumentoInvestigador doc : docs) {
                docsDTO.add(new DocumentoInvestigadorDTO(
                        doc.getId(),
                        doc.getTipo(),
                        doc.getNombreOriginal(),
                        doc.getUrl(),
                        doc.getCategoria(),
                        doc.getFechaSubida() != null ? doc.getFechaSubida().toString() : null));
            }

            // Documento de identificación
            List<DocumentoUsuario> identificaciones = documentoUsuarioRepository.findByUsuarioId(usuario.getId());
            if (!identificaciones.isEmpty()) {
                DocumentoUsuario idDoc = identificaciones.get(0); // solo uno por usuario
                docsDTO.add(0, new DocumentoInvestigadorDTO(
                        idDoc.getId(),
                        idDoc.getTipo(),
                        idDoc.getNombreOriginal(),
                        idDoc.getUrl(),
                        "identidad", // importante para distinguirlo en el frontend
                        idDoc.getFechaSubida() != null ? idDoc.getFechaSubida().toString() : null));
            }

            // Nombre completo
            String nombreCompleto = usuario.getNombres();
            if (usuario.getApellidoPaterno() != null)
                nombreCompleto += " " + usuario.getApellidoPaterno();
            if (usuario.getApellidoMaterno() != null)
                nombreCompleto += " " + usuario.getApellidoMaterno();

            InvestigadorRevisionDTO dto = new InvestigadorRevisionDTO(
                    usuario.getId(),
                    nombreCompleto,
                    usuario.getCorreo(),
                    inv.getInstitucionAdscripcion(),
                    inv.getEstatusValidacion(),
                    inv.getFechaValidacion() != null ? inv.getFechaValidacion().toString() : null,
                    docsDTO,
                    inv.getEspecialidad(),
                    inv.getNivelAcademico(),
                    inv.getClaveIdentificacion() // <-- AQUÍ VA
            );
            resultado.add(dto);
        }
        return resultado;
    }

    public void validarInvestigador(Long usuarioId, boolean aprobado, String motivoRechazo) {
        // Solo usa motivoRechazo si quieres guardar ese dato,
        // si no, puedes ignorarlo (pero el método debe tener los tres argumentos).
        Investigador investigador = investigadorRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Investigador no encontrado"));
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (aprobado) {
            investigador.setEstatusValidacion(true);
            investigador.setFechaValidacion(LocalDate.now());
        } else {
            investigador.setEstatusValidacion(false);
            investigador.setFechaValidacion(null); // O como manejes la fecha de rechazo
            // Si quieres guardar el motivo en algún campo, aquí lo harías.
        }
        investigadorRepository.save(investigador);
    }

    public List<InvestigadorRevisionDTO> obtenerInvestigadoresValidados() {
        List<Investigador> investigadores = investigadorRepository.findByEstatusValidacionTrue();
        List<InvestigadorRevisionDTO> resultado = new ArrayList<>();

        for (Investigador inv : investigadores) {
            Usuario usuario = inv.getUsuario();

            // Documentos académicos
            List<DocumentoInvestigador> docs = documentoInvestigadorRepository.findByInvestigadorId(usuario.getId());
            List<DocumentoInvestigadorDTO> docsDTO = new ArrayList<>();
            for (DocumentoInvestigador doc : docs) {
                docsDTO.add(new DocumentoInvestigadorDTO(
                        doc.getId(),
                        doc.getTipo(),
                        doc.getNombreOriginal(),
                        doc.getUrl(),
                        doc.getCategoria(),
                        doc.getFechaSubida() != null ? doc.getFechaSubida().toString() : null));
            }

            // Documento de identificación
            List<DocumentoUsuario> identificaciones = documentoUsuarioRepository.findByUsuarioId(usuario.getId());
            if (!identificaciones.isEmpty()) {
                DocumentoUsuario idDoc = identificaciones.get(0); // solo uno por usuario
                docsDTO.add(0, new DocumentoInvestigadorDTO(
                        idDoc.getId(),
                        idDoc.getTipo(),
                        idDoc.getNombreOriginal(),
                        idDoc.getUrl(),
                        "identidad",
                        idDoc.getFechaSubida() != null ? idDoc.getFechaSubida().toString() : null));
            }

            // Nombre completo
            String nombreCompleto = usuario.getNombres();
            if (usuario.getApellidoPaterno() != null)
                nombreCompleto += " " + usuario.getApellidoPaterno();
            if (usuario.getApellidoMaterno() != null)
                nombreCompleto += " " + usuario.getApellidoMaterno();

            InvestigadorRevisionDTO dto = new InvestigadorRevisionDTO(
                    usuario.getId(),
                    nombreCompleto,
                    usuario.getCorreo(),
                    inv.getInstitucionAdscripcion(),
                    inv.getEstatusValidacion(),
                    inv.getFechaValidacion() != null ? inv.getFechaValidacion().toString() : null,
                    docsDTO,
                    inv.getEspecialidad(),
                    inv.getNivelAcademico(),
                    inv.getClaveIdentificacion() // <-- Aquí agregas la clave
            );
            resultado.add(dto);
        }
        return resultado;
    }

}
