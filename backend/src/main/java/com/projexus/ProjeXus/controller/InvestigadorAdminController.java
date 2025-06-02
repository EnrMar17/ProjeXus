package com.projexus.ProjeXus.controller;

import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.draw.LineSeparator;
import com.projexus.ProjeXus.dto.InvestigadorRevisionDTO;
import com.projexus.ProjeXus.dto.ValidarInvestigadorDTO;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.service.InvestigadorService;
import jakarta.mail.internet.MimeMessage;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Element;
import java.awt.Color;

import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.PageSize;
import com.lowagie.text.pdf.PdfWriter;
import java.io.ByteArrayOutputStream;

@RestController
@RequestMapping("/api/admin/investigador")
@RequiredArgsConstructor
public class InvestigadorAdminController {

    private final InvestigadorService investigadorService;
    private final UsuarioRepository usuarioRepository;
    private final JavaMailSender mailSender; // Usa directamente JavaMailSender para HTML

    @PostMapping("/validar")
    public ResponseEntity<?> validarInvestigador(@RequestBody ValidarInvestigadorDTO dto) {
        // 1. Cambia el estatus en la base
        investigadorService.validarInvestigador(dto.getUsuarioId(), dto.getAprobado(), dto.getMotivoRechazo());

        // 2. Obtén usuario para el correo
        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // 3. Prepara HTML y asunto
        String asunto, html;
        if (dto.getAprobado()) {
            asunto = "Validación de documentos aprobada";
            html = "<div style='font-family: sans-serif; padding: 20px;'>"
                    + "<h2 style='color: #2e6da4;'>¡Felicidades, " + usuario.getNombres() + "!</h2>"
                    + "<p>Tu registro ha sido validado y ahora eres parte del padrón de investigadores/jueces de ProjeXus.</p>"
                    + "<p style='margin-top: 20px;'>Ahora puedes ingresar con todas las funcionalidades habilitadas para tu rol.</p>"
                    + "<p style='color: #888;'>Gracias por participar en ProjeXus.</p>"
                    + "</div>";
        } else {
            asunto = "Validación de documentos rechazada";
            html = "<div style='font-family: sans-serif; padding: 20px;'>"
                    + "<h2 style='color: #b22222;'>Lo sentimos, " + usuario.getNombres() + ".</h2>"
                    + "<p>Lamentablemente, tu registro como juez/investigador fue rechazado.</p>"
                    + "<p><strong>Motivo:</strong> " + dto.getMotivoRechazo() + "</p>"
                    + "<p>Puedes volver a intentarlo subiendo la documentación correcta o comunicarte con soporte si tienes dudas.</p>"
                    + "<p style='color: #888;'>Gracias por tu interés en ProjeXus.</p>"
                    + "</div>";
        }

        // 4. Enviar correo HTML
        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

            helper.setTo(usuario.getCorreo());
            helper.setSubject(asunto);
            helper.setFrom("ProjeXus <noreply.projexus@gmail.com>");
            helper.setText(html, true); // true para indicar que es HTML

            mailSender.send(mensaje);
            System.out.println("✅ Correo de validación enviado a: " + usuario.getCorreo());
        } catch (Exception e) {
            System.out.println("❌ Error al enviar correo HTML de validación:");
            e.printStackTrace();
            return ResponseEntity.status(500).body("No se pudo enviar el correo.");
        }

        return ResponseEntity.ok().build();
    }

    @GetMapping("/pendientes")
    public ResponseEntity<List<InvestigadorRevisionDTO>> listarPendientes() {
        return ResponseEntity.ok(investigadorService.obtenerInvestigadoresPendientes());
    }

    @GetMapping("/padron")
    public ResponseEntity<List<InvestigadorRevisionDTO>> listarPadron() {
        return ResponseEntity.ok(investigadorService.obtenerInvestigadoresValidados());
    }

    @GetMapping("/padron/pdf")
    public void descargarPadronPdf(HttpServletResponse response) throws Exception {
        List<InvestigadorRevisionDTO> investigadores = investigadorService.obtenerInvestigadoresValidados();

        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=\"padron_investigadores.pdf\"");

        Document document = new Document(PageSize.LETTER);
        PdfWriter.getInstance(document, response.getOutputStream());
        document.open();

        Font titulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Color.BLACK);
        Font encabezado = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.BLACK);
        Font normal = FontFactory.getFont(FontFactory.HELVETICA, 12, Color.BLACK);

        // Título principal
        document.add(new Paragraph("Padrón de Investigadores\n\n", titulo));

        // Encabezados
        document.add(new Paragraph(
                "Nombre                                | Especialidad                | Clave Identificación",
                encabezado));
        document.add(new Paragraph(
                "------------------------------------------------------------------------------------------", normal));

        // Lista horizontal
        for (InvestigadorRevisionDTO inv : investigadores) {
            String nombre = inv.getNombreCompleto();
            String especialidad = inv.getEspecialidad() != null ? inv.getEspecialidad() : "N/A";
            String clave = inv.getClaveIdentificacion() != null ? inv.getClaveIdentificacion() : "N/A";

            // Ajusta el padding a tu gusto
            String linea = String.format("%-35s | %-25s | %s", nombre, especialidad, clave);

            document.add(new Paragraph(linea, normal));
        }

        document.close();
    }

}
