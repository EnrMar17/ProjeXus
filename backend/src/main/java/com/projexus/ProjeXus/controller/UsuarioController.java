package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.UsuarioRegistroRequest;
import com.projexus.ProjeXus.dto.VerificacionDosPasosDTO;
import com.projexus.ProjeXus.dto.VerificarCodigoDTO;
import com.projexus.ProjeXus.model.Convocatoria;
import com.projexus.ProjeXus.model.DocumentoUsuario;
import com.projexus.ProjeXus.model.Equipo;
import com.projexus.ProjeXus.model.EquipoIntegrante;
import com.projexus.ProjeXus.model.InscripcionConvocatoria;
import com.projexus.ProjeXus.model.Institucion;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.model.Verificacion2FA;
import com.projexus.ProjeXus.repository.DocumentoUsuarioRepository;
import com.projexus.ProjeXus.repository.InscripcionConvocatoriaRepository;
import com.projexus.ProjeXus.repository.InstitucionRepository;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import com.projexus.ProjeXus.repository.Verificacion2FARepository;
import com.projexus.ProjeXus.service.AutenticacionService;
import com.projexus.ProjeXus.service.CorreoService;
import com.projexus.ProjeXus.service.SupabaseStorageService;
import com.projexus.ProjeXus.util.JwtUtil;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import com.projexus.ProjeXus.util.JwtUtil;
import com.projexus.ProjeXus.dto.CambioContrasenaDTO;
import com.projexus.ProjeXus.dto.EquipoDTO;
import com.projexus.ProjeXus.dto.LoginRequest;
import com.projexus.ProjeXus.dto.NuevaContrasenaDTO;
import com.projexus.ProjeXus.dto.RecaptchaResponse;
import com.projexus.ProjeXus.dto.RestablecerContrasenaDTO;
import com.projexus.ProjeXus.dto.UsuarioDTO;
import com.projexus.ProjeXus.dto.UsuarioPerfilDTO;
import java.util.Map;
import java.util.stream.Collectors;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.HashMap;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.Optional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url}")
    private String frontendUrl;

    @org.springframework.beans.factory.annotation.Value("${app.backend-url}")
    private String backendUrl;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AutenticacionService autenticacionService;

    @Autowired
    private CorreoService correoService;

    @Autowired
    private SupabaseStorageService supabaseStorageService;

    @Autowired
    private DocumentoUsuarioRepository documentoUsuarioRepository;

    @Autowired
    private InscripcionConvocatoriaRepository inscripcionRepo;

    @Autowired
    private UsuarioRepository usuarioRepo;

    @GetMapping("/convocatoria-asignada")
    public ResponseEntity<?> verificarConvocatoria(@RequestParam String correo) {
        Optional<Usuario> usuarioOpt = usuarioRepo.findUsuarioOptionalByCorreo(correo);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado");
        }

        Usuario usuario = usuarioOpt.get();
        List<InscripcionConvocatoria> inscripciones = inscripcionRepo.findByUsuarioId(usuario.getId());

        if (!inscripciones.isEmpty()) {
            List<Map<String, Object>> convocatorias = inscripciones.stream().map(ins -> {
                Convocatoria c = ins.getConvocatoria();
                Map<String, Object> map = new HashMap<>();
                map.put("id", c.getId());
                map.put("nombre", c.getNombre());
                map.put("estado", c.getEstado());
                map.put("modalidad", c.getModalidad());
                return map;
            }).collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("asignado", true);
            response.put("convocatorias", convocatorias);

            return ResponseEntity.ok(response);
        }

        return ResponseEntity.ok(Map.of("asignado", false));
    }

    @GetMapping("/existe")
    public ResponseEntity<Boolean> correoExiste(@RequestParam String correo) {
        boolean existe = usuarioRepository.existsByCorreo(correo);
        return ResponseEntity.ok(existe);
    }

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

        if ("juez".equalsIgnoreCase(guardado.getRol()) && request.getArchivoIdentidad() != null) {
            DocumentoUsuario documento = new DocumentoUsuario();
            documento.setUsuarioId(guardado.getId());
            documento.setTipo("verificacion-identidad");
            documento.setNombreOriginal("verificacion_juez.pdf");
            documento.setUrl(request.getArchivoIdentidad());
            documentoUsuarioRepository.save(documento);
        }

        enviarCorreoVerificacion(guardado);

        return ResponseEntity.ok(guardado);
    }

    private void enviarCorreoVerificacion(Usuario usuario) {
        String enlace = backendUrl + "/api/usuarios/verificar?token=" + usuario.getTokenVerificacion();

        String html;

        if ("juez".equalsIgnoreCase(usuario.getRol())) {
            html = "<div style='font-family: sans-serif; padding: 20px;'>"
                    + "<h2 style='color: #2e6da4;'>¡Bienvenido a ProjeXus, " + usuario.getNombres() + "!</h2>"
                    + "<p>Gracias por registrarte como <strong>Juez</strong>. Verifica tu correo haciendo clic en el siguiente botón:</p>"
                    + "<a href='" + enlace
                    + "' style='display: inline-block; padding: 10px 20px; background-color: #2e6da4; color: white; text-decoration: none; border-radius: 5px;'>Verificar cuenta</a>"
                    + "<p style='margin-top: 20px;'>Este enlace expira en 24 horas.</p>"
                    + "<p style='color: #888;'>Si no solicitaste esta cuenta, puedes ignorar este correo.</p>"
                    + "</div>";
        } else {
            html = "<div style='font-family: sans-serif; padding: 20px;'>"
                    + "<h2 style='color: #2e6da4;'>¡Bienvenido a ProjeXus, " + usuario.getNombres() + "!</h2>"
                    + "<p>Gracias por registrarte como <strong>Participante</strong>. Verifica tu correo haciendo clic en el siguiente botón:</p>"
                    + "<a href='" + enlace
                    + "' style='display: inline-block; padding: 10px 20px; background-color: #2e6da4; color: white; text-decoration: none; border-radius: 5px;'>Verificar cuenta</a>"
                    + "<p style='margin-top: 20px;'>Este enlace expira en 24 horas.</p>"
                    + "<p style='color: #888;'>Si no solicitaste esta cuenta, puedes ignorar este correo.</p>"
                    + "</div>";
        }

        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

            helper.setTo(usuario.getCorreo());
            helper.setSubject("Verificación de correo - ProjeXus");
            helper.setFrom("ProjeXus <noreply.projexus@gmail.com>");
            helper.setText(html, true);

            mailSender.send(mensaje);
            System.out.println("✅ Correo de verificación enviado a: " + usuario.getCorreo());
        } catch (Exception e) {
            System.out.println("❌ Error al enviar correo HTML:");
            e.printStackTrace();
        }
    }

    @GetMapping("/institucion-por-usuario/{usuarioId}")
    public ResponseEntity<String> obtenerNombreInstitucionPorUsuarioId(@PathVariable Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId).orElse(null);

        if (usuario == null || usuario.getInstitucionId() == null) {
            return ResponseEntity.ok("Sin institución asignada");
        }

        Institucion institucion = institucionRepository
                .findById(usuario.getInstitucionId().intValue())
                .orElse(null);

        if (institucion == null) {
            return ResponseEntity.ok("Institución no encontrada");
        }

        return ResponseEntity.ok(institucion.getNombre());
    }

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

        // Redirección por rol
        String redireccion;
        switch (usuario.getRol().toLowerCase()) {
            case "juez":
                redireccion = frontendUrl + "/dashboards/juez";
                break;
            case "participante":
                redireccion = frontendUrl + "/dashboards/participante";
                break;
            default:
                redireccion = frontendUrl + "/login"; // Por si algún rol no previsto
                break;
        }

        response.sendRedirect(redireccion);
    }

    // CONTRASEÑA ADMIN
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

    // SOLO EL USUARIO LOGEADO
    @PutMapping("/cambiar-contrasena")
    public ResponseEntity<?> cambiarContrasena(@RequestBody CambioContrasenaDTO dto) {
        Usuario usuario = usuarioRepository.findByCorreo(dto.getCorreo());

        if (usuario == null) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        // Verificar que la contraseña actual sea correcta
        if (!passwordEncoder.matches(dto.getContrasenaActual(), usuario.getContrasena())) {
            return ResponseEntity.status(401).body("❌ Contraseña actual incorrecta");
        }

        // Cambiar a la nueva contraseña encriptada
        usuario.setContrasena(passwordEncoder.encode(dto.getNuevaContrasena()));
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

        if (usuario.isVerificacion2FAActivada()) {
            autenticacionService.enviarCodigoVerificacion(usuario);

            Map<String, Object> respuesta = new HashMap<>();
            respuesta.put("verificacionDosPasos", true);
            return ResponseEntity.ok(respuesta);
        }

        String token = jwtUtil.generarTokenConClaims(usuario);
        return ResponseEntity.ok(token);
    }

    @PostMapping("/verificar-codigo")
    public ResponseEntity<?> verificarCodigo(@RequestBody VerificarCodigoDTO dto) {
        boolean resultado = autenticacionService.verificarCodigo(dto.getCorreo(), dto.getCodigo());

        if (!resultado) {
            return ResponseEntity.status(401).body("❌ Código inválido o expirado");
        }

        Usuario usuario = usuarioRepository.findByCorreo(dto.getCorreo());
        String token = jwtUtil.generarTokenConClaims(usuario);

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

    @GetMapping("/perfil")
    public ResponseEntity<UsuarioPerfilDTO> obtenerPerfil(@RequestParam String correo) {
        Usuario usuario = usuarioRepository.findByCorreo(correo);

        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        int edad = 0;
        if (usuario.getFechaNacimiento() != null) {
            edad = Period.between(usuario.getFechaNacimiento(), LocalDate.now()).getYears();
        }

        String rolCapitalizado = usuario.getRol().substring(0, 1).toUpperCase()
                + usuario.getRol().substring(1).toLowerCase();

        // 🔽 Añade aquí el campo
        UsuarioPerfilDTO dto = new UsuarioPerfilDTO(
                usuario.getId(),
                usuario.getNombres(),
                usuario.getApellidoPaterno(),
                usuario.getApellidoMaterno(),
                usuario.getCorreo(),
                usuario.getTelefono(),
                edad,
                rolCapitalizado,
                usuario.getSexo(),
                usuario.getDireccion(),
                usuario.getPais(),
                usuario.getEstado(),
                usuario.getCiudad(),
                usuario.getCodigoPostal(),
                usuario.isVerificacion2FAActivada(),
                usuario.getImagenUrl(),
                usuario.getInstitucionId() // <-- Este campo lo llenas aquí
        );

        return ResponseEntity.ok(dto);
    }

    @PutMapping("/verificacion-dos-pasos/{correo}")
    public ResponseEntity<?> actualizarVerificacionDosPasos(
            @PathVariable String correo,
            @RequestBody VerificacionDosPasosDTO dto) {

        Usuario usuario = usuarioRepository.findByCorreo(correo);
        if (usuario == null) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        usuario.setVerificacion2FAActivada(dto.isActivo());

        usuarioRepository.save(usuario);

        String estado = dto.isActivo() ? "activada" : "desactivada";
        return ResponseEntity.ok("✅ Verificación en dos pasos " + estado + " correctamente");
    }

    @PostMapping("/verificar-codigo-directo")
    public ResponseEntity<?> verificarCodigoDirecto(@RequestBody LoginRequest login) {
        Usuario usuario = usuarioRepository.findByCorreo(login.getCorreo());

        if (usuario == null || !passwordEncoder.matches(login.getContrasena(), usuario.getContrasena())) {
            return ResponseEntity.status(401).body("❌ Credenciales incorrectas");
        }

        if (!usuario.isVerificado()) {
            return ResponseEntity.status(403).body("⚠️ Cuenta no verificada. Revisa tu correo.");
        }

        // Si no tiene verificación en dos pasos, generar token directo
        if (!usuario.isVerificacion2FAActivada()) {
            String token = jwtUtil.generarTokenConClaims(usuario);
            return ResponseEntity.ok(token);
        }

        return ResponseEntity.status(403).body("🔒 Este usuario requiere verificación en dos pasos");
    }

    @PostMapping("/recuperar-contrasena")
    public ResponseEntity<?> recuperarContrasena(@RequestBody Map<String, String> body) {
        String correo = body.get("correo");

        Usuario usuario = usuarioRepository.findByCorreo(correo);

        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Correo no registrado");
        }

        // Generar token y caducidad
        String token = UUID.randomUUID().toString();
        usuario.setTokenRecuperacion(token);
        usuario.setExpiracionTokenRecuperacion(LocalDateTime.now().plusMinutes(30));

        usuarioRepository.save(usuario);

        // Enlace para el frontend
        String enlace = frontendUrl + "/login/restablecer_contra?token=" + token;

        // Enviar el correo
        String html = "<div style='font-family: sans-serif; padding: 20px;'>"
                + "<h2 style='color: #2e6da4;'>Hola, " + usuario.getNombres() + " 👋</h2>"
                + "<p>Recibimos una solicitud para restablecer tu contraseña.</p>"
                + "<p>Haz clic en el siguiente botón para continuar:</p>"
                + "<a href='" + enlace + "' "
                + "style='display: inline-block; padding: 10px 20px; background-color: #2e6da4; "
                + "color: white; text-decoration: none; border-radius: 5px;'>"
                + "Restablecer contraseña</a>"
                + "<p style='margin-top: 20px;'>Este enlace expirará en 30 minutos.</p>"
                + "<p style='color: #888;'>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>"
                + "</div>";

        correoService.enviarCorreoHtml(
                usuario.getCorreo(),
                "Restablecer tu contraseña - ProjeXus",
                html);

        return ResponseEntity.ok("Correo de recuperación enviado");
    }

    @PostMapping("/restablecer-contrasena")
    public ResponseEntity<?> restablecerContrasena(@RequestBody RestablecerContrasenaDTO dto) {
        String token = dto.getToken();
        String nuevaContrasena = dto.getNuevaContrasena();

        // Buscar usuario por token
        Usuario usuario = usuarioRepository.findByTokenRecuperacion(token);
        if (usuario == null || usuario.getExpiracionTokenRecuperacion() == null ||
                usuario.getExpiracionTokenRecuperacion().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Token inválido o expirado");
        }

        // Cambiar contraseña
        String contrasenaEncriptada = passwordEncoder.encode(nuevaContrasena);
        usuario.setContrasena(contrasenaEncriptada);

        // Limpiar el token
        usuario.setTokenRecuperacion(null);
        usuario.setExpiracionTokenRecuperacion(null);
        usuarioRepository.save(usuario);

        return ResponseEntity.ok("✅ Contraseña restablecida correctamente");
    }

    @Autowired
    private InstitucionRepository institucionRepository;

    @GetMapping("/{id}/institucion")
    public ResponseEntity<String> obtenerNombreInstitucion(@PathVariable Long id) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);
        if (usuario == null || usuario.getInstitucionId() == null) {
            return ResponseEntity.ok("Sin institución asignada");
        }

        Institucion institucion = institucionRepository.findById(usuario.getInstitucionId().intValue()).orElse(null);
        if (institucion == null) {
            return ResponseEntity.ok("Institución no encontrada");
        }

        return ResponseEntity.ok(institucion.getNombre());
    }

    // Subida temporal (antes del registro)
    @PostMapping("/documento-temporal")
    public ResponseEntity<?> subirDocumentoTemporal(
            @RequestParam("archivo") MultipartFile archivo) {

        try {
            if (!archivo.getContentType().equals("application/pdf")) {
                return ResponseEntity.badRequest().body("Solo se aceptan archivos PDF.");
            }

            if (archivo.getSize() > 3 * 1024 * 1024) {
                return ResponseEntity.badRequest().body("El archivo excede 3 MB.");
            }

            String nombreTemporal = "verificacion_temp_" + UUID.randomUUID() + ".pdf";
            String url = supabaseStorageService.subirArchivoConNombre(archivo, "documentos-investigadores",
                    nombreTemporal);

            return ResponseEntity.ok(Map.of(
                    "url", url,
                    "nombre", archivo.getOriginalFilename()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error al subir archivo: " + e.getMessage());
        }
    }

    // Registro completo (usuario + archivo juntos)
    @PostMapping(value = "/registro-completo", consumes = "multipart/form-data")
    public ResponseEntity<?> registrarConDocumento(
            @RequestPart("usuario") UsuarioRegistroRequest request,
            @RequestPart("archivo") MultipartFile archivo,
            @RequestParam("recaptchaToken") String recaptchaToken) {

        // Validación reCAPTCHA
        String secretKey = "6LdhZQMrAAAAAPJFIskw-bj-QxTkOhSqpMB218EM";
        String verifyUrl = "https://www.google.com/recaptcha/api/siteverify"
                + "?secret=" + secretKey
                + "&response=" + recaptchaToken;

        RestTemplate restTemplate = new RestTemplate();
        RecaptchaResponse recaptchaResponse = restTemplate.postForObject(verifyUrl, null, RecaptchaResponse.class);

        if (recaptchaResponse == null || !recaptchaResponse.isSuccess()) {
            return ResponseEntity.badRequest().body("❌ reCAPTCHA no válido. Intenta nuevamente.");
        }

        // Crear usuario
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

        // Subir archivo a Supabase ahora sí con userId
        try {
            String nombreFinal = "verificacion_juez_" + guardado.getId() + ".pdf";
            String url = supabaseStorageService.subirArchivoConNombre(archivo, "documentos-investigadores",
                    nombreFinal);

            DocumentoUsuario documento = new DocumentoUsuario();
            documento.setUsuarioId(guardado.getId());
            documento.setTipo("verificacion-identidad");
            documento.setNombreOriginal(archivo.getOriginalFilename());
            documento.setUrl(url);
            documentoUsuarioRepository.save(documento);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("Usuario creado, pero falló al subir el documento: " + e.getMessage());
        }

        enviarCorreoVerificacion(guardado);
        return ResponseEntity.ok(guardado);
    }

    @PutMapping("/actualizar-perfil/{id}")
    public ResponseEntity<?> actualizarPerfil(
            @PathVariable Long id,
            @RequestBody UsuarioPerfilDTO perfilDTO) {

        Optional<Usuario> optionalUsuario = usuarioRepository.findById(id);
        if (optionalUsuario.isEmpty()) {
            return ResponseEntity.status(404).body("Usuario no encontrado");
        }

        Usuario usuario = optionalUsuario.get();

        usuario.setNombres(perfilDTO.getNombres());
        usuario.setApellidoPaterno(perfilDTO.getApellidoPaterno());
        usuario.setApellidoMaterno(perfilDTO.getApellidoMaterno());
        usuario.setCorreo(perfilDTO.getCorreo());
        usuario.setTelefono(perfilDTO.getTelefono());
        usuario.setSexo(perfilDTO.getSexo());
        usuario.setDireccion(perfilDTO.getDireccion());
        usuario.setPais(perfilDTO.getPais());
        usuario.setEstado(perfilDTO.getEstado());
        usuario.setCiudad(perfilDTO.getCiudad());
        usuario.setCodigoPostal(perfilDTO.getCodigoPostal());
        usuario.setImagenUrl(perfilDTO.getImagenUrl());

        usuarioRepository.save(usuario);

        return ResponseEntity.ok("✅ Perfil actualizado correctamente");
    }

    @GetMapping("/{usuarioId}/equipos")
    public ResponseEntity<?> obtenerEquiposPorUsuario(@PathVariable Long usuarioId) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado");
        }

        Usuario usuario = usuarioOpt.get();

        // Todos los equipos donde es integrante
        List<EquipoDTO> equipos = usuario.getEquiposComoIntegrante().stream()
                .filter(ei -> ei.getEquipo().isActivo())
                .map(ei -> new EquipoDTO(ei.getEquipo()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(equipos);
    }

    @GetMapping("/{usuarioId}/equipos-por-convocatoria/{convocatoriaId}")
    public ResponseEntity<?> obtenerEquiposPorUsuarioYConvocatoria(@PathVariable Long usuarioId,
            @PathVariable Long convocatoriaId) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findById(usuarioId);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuario no encontrado");
        }

        Usuario usuario = usuarioOpt.get();

        List<EquipoDTO> equipos = usuario.getEquiposComoIntegrante().stream()
                .map(EquipoIntegrante::getEquipo)
                .filter(equipo -> equipo.getConvocatoria().getId().equals(convocatoriaId))
                .map(EquipoDTO::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(equipos);
    }

}
