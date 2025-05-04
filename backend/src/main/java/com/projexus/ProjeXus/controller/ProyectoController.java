package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.CambioProyecto;
import com.projexus.ProjeXus.model.Proyecto;
import com.projexus.ProjeXus.repository.CambioProyectoRepository;
import com.projexus.ProjeXus.service.ProyectoService;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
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
    public List<Proyecto> obtenerTodos(@RequestParam(required = false) String correo) {
        if (correo != null) {
            return proyectoService.obtenerPorCorreo(correo);
        } else {
            return proyectoService.obtenerTodos();
        }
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

    @PutMapping("/{id}")
    public ResponseEntity<Proyecto> actualizarProyecto(@PathVariable Integer id, @RequestBody Proyecto proyecto) {
        proyecto.setId(id); // Asegura que el ID del path se use
        Proyecto actualizado = proyectoService.guardar(proyecto); // Reutiliza la lógica de guardar
        return ResponseEntity.ok(actualizado);
    }

    @Autowired
    private CambioProyectoRepository cambioRepo;

    @GetMapping("/{id}/historial")
    public List<CambioProyecto> obtenerHistorial(@PathVariable Integer id) {
        Proyecto proyecto = proyectoService.obtenerPorId(id);
        return cambioRepo.findByProyecto(proyecto);
    }

}
