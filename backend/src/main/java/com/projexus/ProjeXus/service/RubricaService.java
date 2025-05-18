package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.dto.CriterioEvaluacionDTO;
import com.projexus.ProjeXus.dto.RubricaDTO;
import com.projexus.ProjeXus.model.CriterioEvaluacion;
import com.projexus.ProjeXus.model.Rubrica;
import com.projexus.ProjeXus.repository.RubricaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RubricaService {

    @Autowired
    private RubricaRepository rubricaRepository;

    public List<RubricaDTO> obtenerTodas() {
        List<Rubrica> rubricas = rubricaRepository.findAll();
        return rubricas.stream().map(this::convertirADTO).collect(Collectors.toList());
    }

    private RubricaDTO convertirADTO(Rubrica rubrica) {
        RubricaDTO dto = new RubricaDTO();
        dto.setId(rubrica.getId());
        dto.setNombre(rubrica.getNombre());
        dto.setDescripcion(rubrica.getDescripcion());
        dto.setPuntajeMaximo(rubrica.getPuntajeMaximo());
        dto.setFechaCreacion(rubrica.getFechaCreacion());

        List<CriterioEvaluacionDTO> criterios = rubrica.getCriterios().stream().map(criterio -> {
            CriterioEvaluacionDTO crit = new CriterioEvaluacionDTO();
            crit.setId(criterio.getId());
            crit.setNombre(criterio.getNombre());
            crit.setDescripcion(criterio.getDescripcion());
            crit.setPuntajeMaximo(criterio.getPuntajeMaximo());
            return crit;
        }).collect(Collectors.toList());

        dto.setCriterios(criterios);
        return dto;
    }

    public RubricaDTO actualizarRubrica(Long id, RubricaDTO dto) {
    Rubrica existente = rubricaRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Rúbrica no encontrada"));

    existente.setNombre(dto.getNombre());
    existente.setDescripcion(dto.getDescripcion());
    existente.setPuntajeMaximo(dto.getPuntajeMaximo());

    // Eliminar criterios anteriores
    existente.getCriterios().clear();

    // Asignar nuevos criterios
    List<CriterioEvaluacion> nuevos = dto.getCriterios().stream().map(c -> {
        CriterioEvaluacion ce = new CriterioEvaluacion();
        ce.setNombre(c.getNombre());
        ce.setDescripcion(c.getDescripcion());
        ce.setPuntajeMaximo(c.getPuntajeMaximo());
        ce.setRubrica(existente); // establecer relación bidireccional
        return ce;
    }).collect(Collectors.toList());

    existente.getCriterios().addAll(nuevos);

    Rubrica actualizada = rubricaRepository.save(existente);

    return convertirADTO(actualizada);
}

}
