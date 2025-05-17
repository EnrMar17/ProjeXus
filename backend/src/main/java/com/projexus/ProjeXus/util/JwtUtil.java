package com.projexus.ProjeXus.util;

import com.projexus.ProjeXus.model.Usuario;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    private static final String SECRET_KEY = "gA8Xz9F5qY2mV1tR4cB7hL0eT6jPz3Nd";

    public String generarTokenConDatos(Usuario usuario) {
        Key key = Keys.hmacShaKeyFor(SECRET_KEY.getBytes(StandardCharsets.UTF_8));

        // ✅ Claims personalizados
        Map<String, Object> claims = new HashMap<>();
        claims.put("id", usuario.getId()); // 👈 AÑADE ESTA LÍNEA
        claims.put("rol", usuario.getRol());
        claims.put("nombres", usuario.getNombres());
        claims.put("apellidoPaterno", usuario.getApellidoPaterno());
        claims.put("apellidoMaterno", usuario.getApellidoMaterno());

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(usuario.getCorreo()) // Se guarda como 'sub'
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 86400000)) // 1 día
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String generarTokenConClaims(Usuario usuario) {
        Key key = Keys.hmacShaKeyFor(SECRET_KEY.getBytes(StandardCharsets.UTF_8));

        return Jwts.builder()
                .setSubject(usuario.getCorreo())
                .claim("id", usuario.getId())
                .claim("rol", usuario.getRol())
                .claim("nombres", usuario.getNombres())
                .claim("apellidoPaterno", usuario.getApellidoPaterno())
                .claim("apellidoMaterno", usuario.getApellidoMaterno())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 86400000)) // 1 día
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String extraerCorreo(String token) {
        Key key = Keys.hmacShaKeyFor(SECRET_KEY.getBytes(StandardCharsets.UTF_8));
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject(); // <- este es el correo que pusiste con .setSubject()
    }

}
