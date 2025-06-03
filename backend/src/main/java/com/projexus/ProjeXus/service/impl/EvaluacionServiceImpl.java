package com.projexus.ProjeXus.service.impl;

import com.projexus.ProjeXus.dto.CriterioEvaluadoDTO;
import com.projexus.ProjeXus.dto.EvaluacionRequestDTO;
import com.projexus.ProjeXus.model.*;
import com.projexus.ProjeXus.repository.*;
import com.projexus.ProjeXus.service.EvaluacionService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.ArrayList;

import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class EvaluacionServiceImpl implements EvaluacionService {

        private final ProyectoRepository proyectoRepository;
        private final RubricaRepository rubricaRepository;
        private final FaseRepository faseRepository;
        private final CriterioEvaluacionRepository criterioEvaluacionRepository;
        private final EvaluacionRepository evaluacionRepository;
        private final EvaluacionCriterioRepository evaluacionCriterioRepository;

        @Override
        public List<Proyecto> obtenerMejoresProyectosPorFase(Long convocatoriaId, int limite, int faseTipoId) {
                Pageable pageable = PageRequest.of(0, limite);

                if (faseTipoId == 1) {
                        return proyectoRepository.findTopByConvocatoriaOrderByCalificacionRegionalDesc(convocatoriaId,
                                        pageable);
                } else if (faseTipoId == 2) {
                        return proyectoRepository.findTopByConvocatoriaOrderByCalificacionEstatalDesc(convocatoriaId,
                                        pageable);
                } else if (faseTipoId == 3) {
                        return proyectoRepository.findTopByConvocatoriaOrderByCalificacionNacionalDesc(convocatoriaId,
                                        pageable);
                } else {
                        return List.of();
                }
        }

        @Override
        @Transactional
        public void registrarEvaluacion(EvaluacionRequestDTO dto, Usuario juez) {
                Proyecto proyecto = proyectoRepository.findById(dto.getProyectoId())
                                .orElseThrow(() -> new RuntimeException("Proyecto no encontrado"));

                Rubrica rubrica = rubricaRepository.findById(dto.getRubricaId())
                                .orElseThrow(() -> new RuntimeException("Rúbrica no encontrada"));

                Fase fase = faseRepository.findById(dto.getFaseId())
                                .orElseThrow(() -> new RuntimeException("Fase no encontrada"));

                boolean yaEvaluado = evaluacionRepository.existsByInvestigadorAndProyectoAndFase(juez, proyecto, fase);
                if (yaEvaluado) {
                        throw new RuntimeException("Este proyecto ya fue evaluado por este juez en esta fase");
                }

                Evaluacion evaluacion = Evaluacion.builder()
                                .investigador(juez)
                                .proyecto(proyecto)
                                .rubrica(rubrica)
                                .fase(fase)
                                .puntajeTotal(dto.getPuntajeTotal())
                                .comentario(dto.getComentarioGeneral())
                                .fechaEvaluacion(LocalDate.now())
                                .build();

                evaluacion = evaluacionRepository.save(evaluacion);

                for (CriterioEvaluadoDTO criterioDTO : dto.getCriterios()) {
                        CriterioEvaluacion criterio = criterioEvaluacionRepository.findById(criterioDTO.getCriterioId())
                                        .orElseThrow(() -> new RuntimeException("Criterio no encontrado"));

                        EvaluacionCriterio evCrit = EvaluacionCriterio.builder()
                                        .evaluacion(evaluacion)
                                        .criterio(criterio)
                                        .puntaje(criterioDTO.getPuntaje())
                                        .comentario(criterioDTO.getComentario())
                                        .build();

                        evaluacionCriterioRepository.save(evCrit);
                }
        }
}
