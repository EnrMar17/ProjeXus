package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.service.ProyectoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/proyectos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ProyectoController {

    private final ProyectoService proyectoService;

    @GetMapping
    public ResponseEntity<List<Proyecto>> obtenerProyectosPorCorreo(@RequestParam String correo) {
        return ResponseEntity.ok(proyectoService.obtenerPorCorreo(correo));
    }

    @PostMapping
    public ResponseEntity<Proyecto> guardarProyecto(@RequestBody Proyecto proyecto) {
        return ResponseEntity.ok(proyectoService.guardar(proyecto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarProyecto(@PathVariable Integer id) {
        proyectoService.eliminar(id);
        return ResponseEntity.ok("Proyecto eliminado");
    }
}
