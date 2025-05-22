package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.ConvocatoriaInvestigador;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Investigador;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface ConvocatoriaInvestigadorRepository extends JpaRepository<ConvocatoriaInvestigador, Long> {

    Optional<ConvocatoriaInvestigador> findByConvocatoriaAndInvestigador(Convocatoria convocatoria, Investigador investigador);

    List<ConvocatoriaInvestigador> findAllByInvestigador(Investigador investigador);

    List<ConvocatoriaInvestigador> findAllByConvocatoria(Convocatoria convocatoria);

    boolean existsByConvocatoriaIdAndInvestigador_Usuario_Id(Long convocatoriaId, Long usuarioId);

    public boolean existsByConvocatoriaAndInvestigador(Convocatoria convocatoria, Investigador investigador);
    

}
