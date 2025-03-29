package com.projexus.ProjeXus.controller;

import com.projexus.ProjeXus.dto.LoginRequest;
import com.projexus.ProjeXus.dto.UsuarioRegistroRequest;
import com.projexus.ProjeXus.model.Usuario;
import com.projexus.ProjeXus.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

<<<<<<< Updated upstream
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
=======
import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*") // Permite solicitudes desde cualquier dominio
>>>>>>> Stashed changes
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

<<<<<<< Updated upstream
    @PostMapping("/registro")
    public ResponseEntity<?> registrarUsuario(@RequestBody UsuarioRegistroRequest request) {
        Optional<Usuario> existente = usuarioRepository.findByCorreo(request.getCorreo());

        if (existente.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("El correo ya está registrado.");
        }

        Usuario usuario = new Usuario();
        usuario.setNombres(request.getNombres());
        usuario.setApellidoPaterno(request.getApellidoPaterno());
        usuario.setApellidoMaterno(request.getApellidoMaterno());
        usuario.setCorreo(request.getCorreo());
        usuario.setRol(request.getRol());
        usuario.setContrasena(passwordEncoder.encode(request.getContrasena()));
        usuario.setCurp(request.getCurp());
        usuario.setSexo(request.getSexo());
        usuario.setFechaNacimiento(java.sql.Date.valueOf(request.getFechaNacimiento()));
        usuario.setTelefono(request.getTelefono());
        usuario.setDireccion(request.getDireccion());
        usuario.setPais(request.getPais());
        usuario.setEstado(request.getEstado());
        usuario.setCiudad(request.getCiudad());
        usuario.setCodigoPostal(request.getCodigoPostal());
        usuario.setInstitucionId(request.getInstitucionId());
        usuario.setImagenUrl(request.getImagenUrl());

        Usuario guardado = usuarioRepository.save(usuario);
        return ResponseEntity.ok(guardado);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByCorreo(loginRequest.getCorreo());

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Usuario no encontrado");
        }

        Usuario usuario = usuarioOpt.get();

        if (!passwordEncoder.matches(loginRequest.getContrasena(), usuario.getContrasena())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Contraseña incorrecta");
        }

        usuario.setContrasena(null); // Para no devolverla al frontend

        return ResponseEntity.ok(usuario);
    }
=======
    // Endpoint para registrar un usuario con contraseña encriptada
    @PostMapping
    public Usuario registrarUsuario(@RequestBody Usuario usuario) {
        // Encriptar la contraseña antes de guardar
        //String contrasenaEncriptada = passwordEncoder.encode(usuario.getContrasena());
        //usuario.setContrasena(contrasenaEncriptada);
        usuario.setContrasena("temp123");
        return usuarioRepository.save(usuario);
    }

    @PutMapping("/actualizarContraseña/{correo}")
    public Usuario actualizarContraseña(@PathVariable String correo, @RequestBody String nuevaContraseña) {
        // Usar el nuevo método findByCorreo para buscar por correo
        Usuario usuario = usuarioRepository.findByCorreo(correo);
        
        if (usuario == null) {
            throw new RuntimeException("Usuario no encontrado");
        }

        // Actualizar la contraseña
        String contrasenaEncriptada = passwordEncoder.encode(nuevaContraseña);
        usuario.setContrasena(contrasenaEncriptada);
        return usuarioRepository.save(usuario);  // Guardar el cambio en la base de datos
    }

    // Endpoint para obtener todos los usuarios
    @GetMapping
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }
>>>>>>> Stashed changes
}
