package com.projexus.ProjeXus.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class CorreoService {

    @Autowired
    private JavaMailSender mailSender;

    // Método para correos simples (texto plano)
    public void enviarCorreo(String to, String subject, String content) {
        // Este lo puedes mantener si aún usas correos simples
    }

    // ✅ Nuevo método para correos HTML
    public void enviarCorreoHtml(String to, String subject, String html) {
        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

            helper.setTo(to);
            helper.setSubject(subject);
            helper.setFrom("ProjeXus <noreply.projexus@gmail.com>");
            helper.setText(html, true); // true = interpreta HTML

            mailSender.send(mensaje);
            System.out.println("✅ Correo HTML enviado a: " + to);
        } catch (Exception e) {
            System.out.println("❌ Error al enviar correo HTML:");
            e.printStackTrace();
        }
    }

    public void enviarInvitacionConCodigo(String correoDestino, String nombreEquipo, String codInvitacion,
            String nombreLider) {
        String asunto = "Invitación a unirte al equipo " + nombreEquipo;
        String html = """
                    <div style='font-family: Arial, sans-serif; padding: 20px;'>
                        <h2 style='color: #0A2E5C;'>¡Has sido invitado a unirte a un equipo en ProjeXus!</h2>
                        <p>El equipo <strong>%s</strong> te ha enviado una invitación %s.</p>
                        <p>Utiliza el siguiente código para unirte:</p>
                        <div style='font-size: 24px; font-weight: bold; color: #4FA2D4; margin: 10px 0;'>%s</div>
                        <a href="https://projeXus.com/unirse?code=%s"
                            style="display:inline-block;margin:14px 0 20px 0;padding:10px 28px;background:#4FA2D4;color:#fff;font-weight:bold;text-decoration:none;border-radius:7px;">
                            Unirme al equipo
                        </a>
                        <p>Ingresa a la plataforma y usa el código para completar tu registro en el equipo.</p>
                        <hr>
                        <p style='font-size: 12px; color: #999;'>Este correo fue generado automáticamente. Por favor, no respondas.</p>
                    </div>
                """
                .formatted(nombreEquipo, (nombreLider != null ? "por parte de <b>" + nombreLider + "</b>" : ""),
                        codInvitacion, codInvitacion);

        enviarCorreoHtml(correoDestino, asunto, html);
    }

}