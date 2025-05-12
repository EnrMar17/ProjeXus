package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.service.CorreoService;
import com.projexus.ProjeXus.service.EquipoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/correo")
public class CorreoController {

    @Autowired
    private CorreoService correoService;

    @Autowired
    private EquipoService equipoService;

    @PostMapping("/invitar")
    public ResponseEntity<String> enviarInvitacion(@RequestBody Map<String, String> datos) {
        String correoDestino = datos.get("correo");
        String codInvitacion = datos.get("codInvitacion");

        if (correoDestino == null || codInvitacion == null) {
            return ResponseEntity.badRequest().body("Faltan parámetros obligatorios.");
        }

        Optional<Equipo> equipoOpt = equipoService.buscarPorCodInvitacion(codInvitacion);
        if (equipoOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Código de invitación no válido.");
        }

        Equipo equipo = equipoOpt.get();
        correoService.enviarInvitacionConCodigo(correoDestino, equipo.getNombre(), equipo.getCodInvitacion());
        return ResponseEntity.ok("Invitación enviada correctamente.");
    }
}
