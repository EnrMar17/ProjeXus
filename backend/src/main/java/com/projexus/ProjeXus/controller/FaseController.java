package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.Fase;
import com.projexus.ProjeXus.repository.FaseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/fases")
@RequiredArgsConstructor
public class FaseController {

    private final FaseRepository faseRepository;

 @GetMapping("/por-convocatoria/{id}")
public ResponseEntity<Fase> obtenerFasePorConvocatoriaId(@PathVariable Long id) {
    System.out.println("Buscando fase para convocatoria ID: " + id);
    return faseRepository.findFirstByConvocatoriaIdOrderByIdDesc(id)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
}
@GetMapping("/test")
public String test() {
    return "funciona";
}


}
