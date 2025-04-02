package com.projexus.ProjeXus.repository;

import com.projexus.ProjeXus.model.Verificacion2FA;
import com.projexus.ProjeXus.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;


import java.util.Optional;

public interface Verificacion2FARepository extends JpaRepository<Verificacion2FA, Long> {
    List<Verificacion2FA> findByUsuarioAndValidoTrue(Usuario usuario);
}

