package com.projexus.ProjeXus.service;

import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.model.Verificacion2FA;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.repository.Verificacion2FARepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class AutenticacionService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private Verificacion2FARepository verificacion2FARepository;

    @Autowired
    private JavaMailSender mailSender;

    public void enviarCodigoVerificacion(Usuario usuario) {
        String codigo = String.format("%06d", new Random().nextInt(999999));

        Verificacion2FA verificacion = new Verificacion2FA();
        verificacion.setUsuario(usuario);
        verificacion.setCodigo(codigo);
        verificacion.setFechaGeneracion(LocalDateTime.now());
        verificacion2FARepository.save(verificacion);

        SimpleMailMessage mensaje = new SimpleMailMessage();
        mensaje.setTo(usuario.getCorreo());
        mensaje.setSubject("Código de verificación");
        mensaje.setText("Tu código de verificación es: " + codigo);
        mailSender.send(mensaje);
    }

    public boolean verificarCodigo(String correo, String codigoIngresado) {
        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null)
            return false;

        Verificacion2FA verificacion = verificacion2FARepository.findByUsuarioAndValidoTrue(usuario)
                .orElse(null);

        if (verificacion == null)
            return false;

        boolean valido = verificacion.getCodigo().equals(codigoIngresado)
                && verificacion.getFechaGeneracion().isAfter(LocalDateTime.now().minusMinutes(10));

        if (valido) {
            verificacion.setValido(false);
            verificacion2FARepository.save(verificacion);
        }

        return valido;
    }
}
