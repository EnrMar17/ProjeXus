package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.UsuarioRegistroRequest;
import com.projexus.ProjeXus.dto.VerificarCodigoDTO;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.model.Verificacion2FA;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.repository.Verificacion2FARepository;
import com.projexus.ProjeXus.util.JwtUtil;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.client.RestTemplate;
import com.projexus.ProjeXus.util.JwtUtil;

import com.projexus.ProjeXus.dto.LoginRequest;
import com.projexus.ProjeXus.dto.NuevaContrasenaDTO;
import com.projexus.ProjeXus.dto.RecaptchaResponse;
import com.projexus.ProjeXus.dto.UsuarioDTO;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private Verificacion2FARepository verificacion2FARepository;

    // REGISTRO CON VERIFICACIÓN
    @PostMapping(consumes = "application/json", produces = "application/json")
    public ResponseEntity<?> registrarUsuario(@RequestBody UsuarioRegistroRequest request,
            @RequestParam("recaptchaToken") String recaptchaToken) {
        // Validar reCAPTCHA
        String secretKey = "6LdhZQMrAAAAAPJFIskw-bj-QxTkOhSqpMB218EM";
        String verifyUrl = "https://www.google.com/recaptcha/api/siteverify"
                + "?secret=" + secretKey
                + "&response=" + recaptchaToken;

        RestTemplate restTemplate = new RestTemplate();
        RecaptchaResponse recaptchaResponse = restTemplate.postForObject(verifyUrl, null, RecaptchaResponse.class);

        if (recaptchaResponse == null || !recaptchaResponse.isSuccess()) {
            return ResponseEntity.badRequest().body("❌ reCAPTCHA no válido. Intenta nuevamente.");
        }

        // Si reCAPTCHA es válido, continuar con el registro
        Usuario usuario = new Usuario();
        usuario.setNombres(request.getNombres());
        usuario.setApellidoPaterno(request.getApellidoPaterno());
        usuario.setApellidoMaterno(request.getApellidoMaterno());
        usuario.setCorreo(request.getCorreo());

        String contrasenaEncriptada = passwordEncoder.encode(request.getContrasena());
        usuario.setContrasena(contrasenaEncriptada);

        usuario.setRol(request.getRol());
        usuario.setSexo(request.getSexo());
        usuario.setFechaNacimiento(request.getFechaNacimiento());
        usuario.setTelefono(request.getTelefono());
        usuario.setDireccion(request.getDireccion());
        usuario.setCurp(request.getCurp());
        usuario.setPais(request.getPais());
        usuario.setEstado(request.getEstado());
        usuario.setCiudad(request.getCiudad());
        usuario.setCodigoPostal(request.getCodigoPostal());
        usuario.setInstitucionId(request.getInstitucionId());
        usuario.setImagenUrl(request.getImagenUrl());

        usuario.setVerificado(false);
        usuario.setTokenVerificacion(UUID.randomUUID().toString());
        usuario.setExpiracionToken(LocalDateTime.now().plusHours(24));

        Usuario guardado = usuarioRepository.save(usuario);
        enviarCorreoVerificacion(guardado);

        return ResponseEntity.ok(guardado);
    }

    private void enviarCorreoVerificacion(Usuario usuario) {
        String enlace = "http://localhost:8080/api/usuarios/verificar?token=" + usuario.getTokenVerificacion();

        String html = "<div style='font-family: sans-serif; padding: 20px;'>"
                + "<h2 style='color: #2e6da4;'>¡Bienvenido a ProjeXus, " + usuario.getNombres() + "!</h2>"
                + "<p>Gracias por registrarte. Por favor verifica tu correo haciendo clic en el siguiente botón:</p>"
                + "<a href='" + enlace
                + "' style='display: inline-block; padding: 10px 20px; background-color: #2e6da4; color: white; text-decoration: none; border-radius: 5px;'>Verificar cuenta</a>"
                + "<p style='margin-top: 20px;'>Este enlace expira en 24 horas.</p>"
                + "<p style='color: #888;'>Si no solicitaste esta cuenta, puedes ignorar este correo.</p>"
                + "</div>";

        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

            helper.setTo(usuario.getCorreo());
            helper.setSubject("Verificación de correo - ProjeXus");
            helper.setFrom("ProjeXus <noreply.projexus@gmail.com>");
            helper.setText(html, true); // true para que interprete HTML

            mailSender.send(mensaje);
            System.out.println("✅ Correo de verificación enviado (HTML) a: " + usuario.getCorreo());
        } catch (Exception e) {
            System.out.println("❌ Error al enviar correo HTML:");
            e.printStackTrace();
        }
    }

    // VERIFICACIÓN DE CUENTA
    @GetMapping("/verificar")
    public void verificarCuenta(@RequestParam String token, HttpServletResponse response) throws Exception {
        Usuario usuario = usuarioRepository.findByTokenVerificacion(token);

        if (usuario == null || usuario.getExpiracionToken().isBefore(LocalDateTime.now())) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Token inválido o expirado");
            return;
        }

        usuario.setVerificado(true);
        usuario.setTokenVerificacion(null);
        usuario.setExpiracionToken(null);
        usuarioRepository.save(usuario);

        // Puedes redirigirlo a una página de confirmación
        response.sendRedirect("http://localhost:3000/registro/participante/equipo");
    }

    // CONTRASEÑA
    @PutMapping("/actualizarContraseña/{correo}")
    public ResponseEntity<?> actualizarContraseña(
            @PathVariable String correo,
            @RequestBody NuevaContrasenaDTO dto) {

        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        // Aquí se encripta la nueva contraseña antes de guardarla
        String contrasenaEncriptada = passwordEncoder.encode(dto.getNuevaContrasena());
        usuario.setContrasena(contrasenaEncriptada);
        usuarioRepository.save(usuario);

        return ResponseEntity.ok("✅ Contraseña actualizada correctamente");
    }

    // LISTADO DE USUARIOS
    @GetMapping
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest login) {
        Usuario usuario = usuarioRepository.findByCorreo(login.getCorreo());

        if (usuario == null || !passwordEncoder.matches(login.getContrasena(), usuario.getContrasena())) {
            return ResponseEntity.status(401).body("❌ Credenciales incorrectas");
        }

        if (!usuario.isVerificado()) {
            return ResponseEntity.status(403).body("⚠️ Cuenta no verificada. Revisa tu correo.");
        }

        // Generar código de 6 dígitos
        String codigo = String.format("%06d", new Random().nextInt(999999));

        Verificacion2FA verificacion = new Verificacion2FA();
        verificacion.setUsuario(usuario);
        verificacion.setCodigo(codigo);
        verificacion.setFechaGeneracion(LocalDateTime.now());
        verificacion.setValido(true);
        verificacion2FARepository.save(verificacion);

        // Enviar por correo
        SimpleMailMessage mensaje = new SimpleMailMessage();
        mensaje.setTo(usuario.getCorreo());
        mensaje.setSubject("Código de verificación - ProjeXus");
        mensaje.setText("Tu código de verificación es: " + codigo);
        mailSender.send(mensaje);

        return ResponseEntity.ok("✅ Código de verificación enviado al correo");
    }

    @PostMapping("/verificar-codigo")
    public ResponseEntity<?> verificarCodigo(@RequestBody VerificarCodigoDTO dto) {
        Usuario usuario = usuarioRepository.findByCorreo(dto.getCorreo());

        if (usuario == null) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        Verificacion2FA verificacion = verificacion2FARepository.findByUsuarioAndValidoTrue(usuario)
                .orElse(null);

        if (verificacion == null || !verificacion.getCodigo().equals(dto.getCodigo())
                || verificacion.getFechaGeneracion().isBefore(LocalDateTime.now().minusMinutes(10))) {
            return ResponseEntity.status(401).body("❌ Código inválido o expirado");
        }

        // Código válido, marcar como usado
        verificacion.setValido(false);
        verificacion2FARepository.save(verificacion);

        // Generar JWT
        String token = jwtUtil.generarToken(usuario.getCorreo());

        return ResponseEntity.ok().body(token);
    }

    // VERIFICACION DE OAUTH
    @GetMapping("/verificar-registro")
    public ResponseEntity<String> verificarRegistro(@RequestParam String correo) {
        Usuario usuario = usuarioRepository.findByCorreo(correo);

        if (usuario == null) {
            System.out.println("🔎 Usuario NO REGISTRADO: " + correo);
            return ResponseEntity.ok("NO_REGISTRADO");
        }

        boolean datosCompletos = usuario.getInstitucionId() != null &&
                usuario.getSexo() != null &&
                usuario.getFechaNacimiento() != null &&
                usuario.getTelefono() != null &&
                usuario.getDireccion() != null &&
                usuario.getPais() != null &&
                usuario.getEstado() != null &&
                usuario.getCiudad() != null &&
                usuario.getCodigoPostal() != null &&
                usuario.isVerificado();

        if (datosCompletos) {
            System.out.println("✅ Usuario REGISTRADO: " + correo);
            return ResponseEntity.ok("REGISTRADO");
        } else {
            System.out.println("🟡 Usuario INCOMPLETO: " + correo);
            return ResponseEntity.ok("INCOMPLETO");
        }
    }

    @GetMapping("/estudiantes")
    public ResponseEntity<List<UsuarioDTO>> obtenerSoloEstudiantes() {
        List<UsuarioDTO> estudiantes = usuarioRepository.findAll().stream()
                .filter(usuario -> "participante".equalsIgnoreCase(usuario.getRol()))
                .map(usuario -> {
                    int edad = Period.between(usuario.getFechaNacimiento(), LocalDate.now()).getYears();
                    String apellidos = usuario.getApellidoPaterno() + " " + usuario.getApellidoMaterno();
                    String rolCapitalizado = usuario.getRol().substring(0, 1).toUpperCase()
                            + usuario.getRol().substring(1).toLowerCase(); // 👉 capitaliza
                    return new UsuarioDTO(
                            usuario.getId(),
                            usuario.getNombres(),
                            apellidos,
                            usuario.getCorreo(),
                            usuario.getTelefono(),
                            edad,
                            rolCapitalizado,
                            usuario.getSexo());
                })
                .sorted((a, b) -> a.getNombres().compareToIgnoreCase(b.getNombres()))
                .toList();

        return ResponseEntity.ok(estudiantes);
    }

    @DeleteMapping("/eliminar/{id}")
    public ResponseEntity<?> eliminarUsuario(@PathVariable Long id) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);
        if (usuario == null) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        usuarioRepository.delete(usuario);
        return ResponseEntity.ok("✅ Usuario eliminado correctamente");
    }

}
