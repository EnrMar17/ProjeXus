package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.FaseTipo;
import com.projexus.ProjeXus.repository.FaseTipoRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fase-tipos")
@CrossOrigin(origins = "*")
public class FaseTipoController {

    private final FaseTipoRepository faseTipoRepository;

    public FaseTipoController(FaseTipoRepository faseTipoRepository) {
        this.faseTipoRepository = faseTipoRepository;
    }

    @GetMapping
    public List<FaseTipo> obtenerFases() {
        return faseTipoRepository.findAll();
    }
}
