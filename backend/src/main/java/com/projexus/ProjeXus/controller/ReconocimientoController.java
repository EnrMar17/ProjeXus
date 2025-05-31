package com.projexus.ProjeXus.controller;

import com.google.zxing.WriterException;
import com.lowagie.text.DocumentException;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.Reconocimiento;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.ConvocatoriaRepository;
import com.projexus.ProjeXus.repository.ReconocimientoRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.ReconocimientoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.HashMap;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reconocimientos")
public class ReconocimientoController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ConvocatoriaRepository convocatoriaRepository;

    @Autowired
    private ReconocimientoRepository reconocimientoRepository;

    @Autowired
    private ReconocimientoService reconocimientoService;

    @PostMapping("/generar")
    /*public String generarReconocimientos(@RequestParam Long convocatoriaId) {
        Convocatoria convocatoria = convocatoriaRepository.findById(convocatoriaId).orElse(null);
        if (convocatoria == null) {
            return "Convocatoria no encontrada";
        }

        List<Usuario> participantes = usuarioRepository.buscarPorInscripcion(convocatoriaId);
        System.out.println("🔍 Total de usuarios encontrados: " + participantes.size());

        // Reconocimientos individuales neutrales
        for (Usuario usuario : participantes) {
            System.out.println("🎯 Generando para: " + usuario.getNombres());

            try {
                Reconocimiento r = new Reconocimiento();
                r.setClaveUnica("PROJEXUS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                r.setTipo("PARTICIPACION");
                r.setFechaGeneracion(LocalDate.now());
                r.setUsuario(usuario);
                r.setConvocatoria(convocatoria);

                reconocimientoService.generarReconocimientoPDF(r);
                reconocimientoRepository.save(r);

            } catch (IOException | DocumentException | WriterException e) {
                e.printStackTrace();
                return "Error al generar PDF para " + usuario.getNombres() + ": " + e.getMessage();
            }
        }*/

        // Reconocimiento adicional al líder con nombre del equipo
        /*participantes.stream()
                .filter(Usuario::isLider)
                .forEach(lider -> {
                    if (lider.getEquipo() != null) {
                        try {
                            Reconocimiento rEquipo = new Reconocimiento();
                            rEquipo.setClaveUnica(
                                    "PROJEXUS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                            rEquipo.setTipo("EQUIPO");
                            rEquipo.setFechaGeneracion(LocalDate.now());
                            rEquipo.setUsuario(lider);
                            rEquipo.setConvocatoria(convocatoria);

                            String nombreEquipo = lider.getEquipo().getNombre();
                            String textoExtra = "Equipo: " + nombreEquipo;

                            reconocimientoService.generarReconocimientoPDFConTextoExtra(rEquipo, textoExtra);
                            reconocimientoRepository.save(rEquipo);

                        } catch (IOException | DocumentException | WriterException e) {
                            e.printStackTrace();
                            System.out.println(
                                    "Error al generar reconocimiento de equipo para " + lider.getNombres() + ": "
                                            + e.getMessage());
                        }
                    } else {
                        System.out.println("⚠️ El líder " + lider.getNombres()
                                + " no tiene equipo asignado. Se omite reconocimiento de equipo.");
                    }
                });

        return "Reconocimientos generados exitosamente";
    }*/

    @GetMapping("/verificar/{clave}")
    public ResponseEntity<?> verificarReconocimiento(@PathVariable String clave) {
        Reconocimiento reconocimiento = reconocimientoRepository.findByClaveUnica(clave);

        if (reconocimiento == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("❌ Clave no válida");
        }

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("nombre", reconocimiento.getUsuario().getNombres() + " " +
                reconocimiento.getUsuario().getApellidoPaterno() + " " +
                reconocimiento.getUsuario().getApellidoMaterno());
        respuesta.put("tipo", reconocimiento.getTipo());
        respuesta.put("convocatoria", reconocimiento.getConvocatoria().getNombre());
        respuesta.put("fecha", reconocimiento.getFechaGeneracion());

        return ResponseEntity.ok(respuesta);
    }

}
