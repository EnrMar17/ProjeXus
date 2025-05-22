package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Investigador;
import com.projexus.ProjeXus.model.ConvocatoriaInvestigador;
import com.projexus.ProjeXus.repository.ConvocatoriaInvestigadorRepository;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InvestigadorRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ConvocatoriaInvestigadorService {

    private final ConvocatoriaInvestigadorRepository relacionRepo;
    private final ConvocatoriaRepository convocatoriaRepo;
    private final InvestigadorRepository investigadorRepo;

    // ✅ Registrar juez usando usuarioId
    public boolean registrarJuezEnConvocatoria(Long convocatoriaId, Long usuarioId) {
        Convocatoria convocatoria = convocatoriaRepo.findById(convocatoriaId)
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));

        Investigador investigador = investigadorRepo.findByUsuarioId(usuarioId);
        if (investigador == null) {
            throw new RuntimeException("Investigador no encontrado");
        }

        // Depuración
        System.out.println("✅ Registrando juez con usuario_id = " + usuarioId);
        System.out.println("🔎 ID del investigador encontrado = " + investigador.getUsuarioId());
        System.out.println("📎 Usuario.id del investigador = " +
                (investigador.getUsuario() != null ? investigador.getUsuario().getId() : "null"));

        if (relacionRepo.existsByConvocatoriaAndInvestigador(convocatoria, investigador)) {
            return false; // ya está registrado
        }

        ConvocatoriaInvestigador relacion = new ConvocatoriaInvestigador();
        relacion.setConvocatoria(convocatoria);
        relacion.setInvestigador(investigador);
        relacionRepo.save(relacion);

        return true;
    }

    // ✅ Verificar si el juez ya está registrado
    public boolean estaRegistrado(Long convocatoriaId, Long usuarioId) {
        Convocatoria convocatoria = convocatoriaRepo.findById(convocatoriaId)
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));

        Investigador investigador = investigadorRepo.findByUsuarioId(usuarioId);
        if (investigador == null) return false;

        return relacionRepo.existsByConvocatoriaAndInvestigador(convocatoria, investigador);
    }

    // ✅ Obtener todas las convocatorias donde el juez está registrado
    public List<ConvocatoriaInvestigador> obtenerConvocatoriasDeJuez(Long usuarioId) {
        Investigador investigador = investigadorRepo.findByUsuarioId(usuarioId);
        if (investigador == null) {
            throw new RuntimeException("Investigador no encontrado");
        }
        return relacionRepo.findAllByInvestigador(investigador);
    }

    // ✅ Obtener todos los jueces de una convocatoria
    public List<ConvocatoriaInvestigador> obtenerJuecesDeConvocatoria(Long convocatoriaId) {
        Convocatoria convocatoria = convocatoriaRepo.findById(convocatoriaId)
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));
        return relacionRepo.findAllByConvocatoria(convocatoria);
    }
}
