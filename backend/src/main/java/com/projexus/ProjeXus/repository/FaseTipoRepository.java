package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.FaseTipo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FaseTipoRepository extends JpaRepository<FaseTipo, Long> {}
