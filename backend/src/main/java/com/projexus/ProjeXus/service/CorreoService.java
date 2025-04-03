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
}


