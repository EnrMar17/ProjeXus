package com.projexus.ProjeXus.util;

import com.projexus.ProjeXus.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    private static final long EXPIRACION_MS = 86_400_000L; // 1 día

    private final Key key;

    /**
     * El secreto viene de la propiedad jwt.secret (variable JWT_SECRET).
     * Si falta o es corto, la aplicación no arranca: nunca se usa un valor por defecto.
     */
    public JwtUtil(@Value("${jwt.secret:}") String secret) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException(
                    "jwt.secret no está configurado o tiene menos de 32 caracteres. "
                            + "Define JWT_SECRET en application-local.properties o como variable de entorno.");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generarTokenConClaims(Usuario usuario) {
        return Jwts.builder()
                .setSubject(usuario.getCorreo())
                .claim("id", usuario.getId())
                .claim("rol", usuario.getRol())
                .claim("nombres", usuario.getNombres())
                .claim("apellidoPaterno", usuario.getApellidoPaterno())
                .claim("apellidoMaterno", usuario.getApellidoMaterno())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRACION_MS))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /** Mismo contenido que generarTokenConClaims; se conserva por compatibilidad. */
    public String generarTokenConDatos(Usuario usuario) {
        return generarTokenConClaims(usuario);
    }

    /** Devuelve los claims si el token es válido y no ha expirado; si no, null. */
    public Claims validarToken(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public String extraerCorreo(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }
}
