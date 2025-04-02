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
import java.util.List;
import java.util.Random;

@Service
public class AutenticacionService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private Verificacion2FARepository verificacion2FARepository;

    @Autowired
    private JavaMailSender mailSender;

    /**
     * Genera y envía un nuevo código 2FA por correo electrónico
     * Invalida los códigos anteriores activos para ese usuario
     */
    public void enviarCodigoVerificacion(Usuario usuario) {
        // ❌ Invalidar códigos anteriores
        List<Verificacion2FA> anteriores = verificacion2FARepository.findByUsuarioAndValidoTrue(usuario);
        for (Verificacion2FA anterior : anteriores) {
            anterior.setValido(false);
            verificacion2FARepository.save(anterior);
        }

        // ✅ Generar nuevo código
        String codigo = String.format("%06d", new Random().nextInt(999999));

        Verificacion2FA verificacion = new Verificacion2FA();
        verificacion.setUsuario(usuario);
        verificacion.setCodigo(codigo);
        verificacion.setFechaGeneracion(LocalDateTime.now());
        verificacion.setValido(true);
        verificacion2FARepository.save(verificacion);

        // ✉️ Enviar correo
        SimpleMailMessage mensaje = new SimpleMailMessage();
        mensaje.setTo(usuario.getCorreo());
        mensaje.setSubject("Código de verificación - ProjeXus");
        mensaje.setText("Tu código de verificación es: " + codigo);
        mailSender.send(mensaje);
    }

    /**
     * Verifica el código 2FA enviado por el usuario
     * Si es correcto y dentro del tiempo, lo invalida y permite el acceso
     */
    public boolean verificarCodigo(String correo, String codigoIngresado) {
        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null)
            return false;

        List<Verificacion2FA> verificaciones = verificacion2FARepository.findByUsuarioAndValidoTrue(usuario);
        if (verificaciones.isEmpty())
            return false;

        Verificacion2FA verificacion = verificaciones.get(0); // puedes ordenar en el repo por fecha si prefieres

        boolean valido = verificacion.getCodigo().equals(codigoIngresado)
                && verificacion.getFechaGeneracion().isAfter(LocalDateTime.now().minusMinutes(10));

        if (valido) {
            verificacion.setValido(false); // invalidar para no reutilizar
            verificacion2FARepository.save(verificacion);
        }

        return valido;
    }
}
