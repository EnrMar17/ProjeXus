package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.DocumentoInvestigador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;



@Repository
public interface DocumentoInvestigadorRepository extends JpaRepository<DocumentoInvestigador, Long> {
    List<DocumentoInvestigador> findByInvestigadorId(Long investigadorId);
    List<DocumentoInvestigador> findByInvestigadorIdAndCategoria(Long investigadorId, String categoria);}
