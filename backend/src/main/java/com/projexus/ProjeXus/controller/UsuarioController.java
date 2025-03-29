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

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*") // Permite solicitudes desde cualquier dominio
public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Endpoint para registrar un usuario con contraseña encriptada
    @PostMapping(consumes = "application/json", produces = "application/json")
public ResponseEntity<Usuario> registrarUsuario(@RequestBody UsuarioRegistroRequest request) {
    Usuario usuario = new Usuario();

    usuario.setNombres(request.getNombres());
    usuario.setApellidoPaterno(request.getApellidoPaterno());
    usuario.setApellidoMaterno(request.getApellidoMaterno());
    usuario.setCorreo(request.getCorreo());

    // Encriptar la contraseña (puedes quitar si aún no configuras seguridad)
    // String contrasenaEncriptada = passwordEncoder.encode(request.getContrasena());
    // usuario.setContrasena(contrasenaEncriptada);
    usuario.setContrasena(request.getContrasena());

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

    Usuario guardado = usuarioRepository.save(usuario);
    return ResponseEntity.ok(guardado);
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
}
