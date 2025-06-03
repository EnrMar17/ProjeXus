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
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.HashMap;
import java.io.FileInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.Optional;
import java.io.File;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

// Usa tu servicio real de autenticación
import org.springframework.security.core.annotation.AuthenticationPrincipal;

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
    public String generarReconocimientos(@RequestParam Long convocatoriaId) {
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
        }

        return "Reconocimientos generados exitosamente";

    }

    @PostMapping("/generar-y-descargar")
    public ResponseEntity<Resource> generarYDescargarReconocimiento(
            @RequestParam Long convocatoriaId,
            @RequestParam Long usuarioId) {

        Optional<Convocatoria> optionalConvocatoria = convocatoriaRepository.findById(convocatoriaId);
        Optional<Usuario> optionalUsuario = usuarioRepository.findById(usuarioId);

        if (optionalConvocatoria.isEmpty() || optionalUsuario.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        Convocatoria convocatoria = optionalConvocatoria.get();
        Usuario usuario = optionalUsuario.get();

        try {
            // Crear y guardar el reconocimiento
            Reconocimiento r = new Reconocimiento();
            r.setClaveUnica("PROJEXUS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            r.setTipo("PARTICIPACION");
            r.setFechaGeneracion(LocalDate.now());
            r.setUsuario(usuario);
            r.setConvocatoria(convocatoria);

            reconocimientoService.generarReconocimientoPDF(r);
            reconocimientoRepository.save(r);

            // Preparar el archivo para descarga
            File archivo = new File(r.getNombreArchivoPDF());
            if (!archivo.exists()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }

            InputStreamResource resource = new InputStreamResource(new FileInputStream(archivo));

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + archivo.getName())
                    .contentLength(archivo.length())
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(resource);

        } catch (IOException | DocumentException | WriterException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/generar-individual")
    public ResponseEntity<String> generarReconocimientoIndividual(
            @RequestParam Long convocatoriaId,
            @RequestParam Long usuarioId) {

        Optional<Convocatoria> optionalConvocatoria = convocatoriaRepository.findById(convocatoriaId);
        Optional<Usuario> optionalUsuario = usuarioRepository.findById(usuarioId);

        if (optionalConvocatoria.isEmpty() || optionalUsuario.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Convocatoria o usuario no encontrados.");
        }

        Convocatoria convocatoria = optionalConvocatoria.get();
        Usuario usuario = optionalUsuario.get();

        try {
            Reconocimiento r = new Reconocimiento();
            r.setClaveUnica("PROJEXUS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            r.setTipo("PARTICIPACION");
            r.setFechaGeneracion(LocalDate.now());
            r.setUsuario(usuario);
            r.setConvocatoria(convocatoria);

            reconocimientoService.generarReconocimientoPDF(r);
            reconocimientoRepository.save(r);

            return ResponseEntity.ok("Reconocimiento generado exitosamente.");
        } catch (IOException | DocumentException | WriterException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al generar el reconocimiento: " + e.getMessage());
        }
    }

    @GetMapping("/descargar")
    public ResponseEntity<Resource> descargarMiReconocimiento(@RequestParam Long convocatoriaId,
            @AuthenticationPrincipal Usuario usuario) {

        Optional<Reconocimiento> optional = reconocimientoRepository
                .findByUsuarioIdAndConvocatoriaId(usuario.getId(), convocatoriaId);

        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Reconocimiento reconocimiento = optional.get();
        File archivo = new File(reconocimiento.getNombreArchivoPDF());

        if (!archivo.exists()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        try {
            InputStreamResource resource = new InputStreamResource(new FileInputStream(archivo));

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + archivo.getName())
                    .contentLength(archivo.length())
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(resource);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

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
