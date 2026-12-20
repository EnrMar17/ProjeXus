package com.projexus.ProjeXus.config;

import com.projexus.ProjeXus.util.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Seguridad por JWT (sin sesión). Reglas, en orden de prioridad:
 *  1. Rutas públicas (login, registro, recuperación, consulta pública de convocatorias, verificación de QR).
 *  2. Rutas solo para administrador y para juez.
 *  3. Todo lo demás exige un token válido de cualquier rol.
 */
@Configuration
public class SecurityConfig {

    private static final String ADMIN = "ADMINISTRADOR";
    private static final String JUEZ = "JUEZ";

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtUtil jwtUtil) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // API sin cookies: el token viaja en el header Authorization
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .addFilterBefore(new JwtAuthenticationFilter(jwtUtil), UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/error").permitAll()

                        // ---------- Solo administrador (antes de las reglas públicas) ----------
                        .requestMatchers("/api/admin/**", "/api/dashboard/**", "/api/actividad/**",
                                "/api/estadisticas/**").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.GET,
                                "/api/usuarios", "/api/usuarios/estudiantes", "/api/usuarios/activos",
                                "/api/usuarios/participantes/**",
                                "/api/evaluaciones/completadas", "/api/investigadores/count",
                                "/api/inscripciones/total", "/api/equipos/count",
                                "/api/convocatorias/abiertas", "/api/convocatorias/cerradas",
                                "/api/convocatorias/finalizadas", "/api/convocatorias/*/inscritos",
                                "/api/proyectos/count", "/api/proyectos/convocatoria/mas-popular",
                                "/api/proyectos/por-convocatoria").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.POST, "/api/convocatorias",
                                "/api/reconocimientos/generar", "/api/reconocimientos/generar-individual",
                                "/api/instituciones", "/api/rubricas").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.PUT, "/api/convocatorias/*", "/api/convocatorias/actualizar-fase/*",
                                "/api/instituciones/*", "/api/rubricas/*", "/api/equipos/*/desactivar",
                                "/api/investigador/validar/*", "/api/usuarios/actualizarContrase*/**").hasRole(ADMIN)
                        .requestMatchers(HttpMethod.DELETE, "/api/convocatorias/*", "/api/instituciones/*",
                                "/api/usuarios/eliminar/*").hasRole(ADMIN)

                        // ---------- Evaluar: juez o administrador ----------
                        .requestMatchers(HttpMethod.POST, "/api/evaluaciones", "/api/evaluaciones/proyecto")
                        .hasAnyRole(JUEZ, ADMIN)

                        // ---------- Públicas ----------
                        .requestMatchers(HttpMethod.POST,
                                "/api/usuarios/login", "/api/usuarios/verificar-codigo",
                                "/api/usuarios/verificar-codigo-directo", "/api/usuarios/recuperar-contrasena",
                                "/api/usuarios/restablecer-contrasena", "/api/usuarios",
                                "/api/usuarios/registro-completo", "/api/usuarios/documento-temporal").permitAll()
                        .requestMatchers(HttpMethod.GET,
                                "/api/health", "/api/health/db",
                                "/api/usuarios/existe", "/api/usuarios/verificar", "/api/usuarios/verificar-registro",
                                "/api/instituciones/resumen", "/api/reconocimientos/verificar/*",
                                "/api/convocatorias", "/api/convocatorias/recientes",
                                "/api/convocatorias/eventos-proximos", "/api/convocatorias/{id:\\d+}").permitAll()

                        // ---------- Cualquier otro: usuario con sesión ----------
                        .anyRequest().authenticated());

        return http.build();
    }

    /** Orígenes permitidos: propiedad app.cors.allowed-origins (separados por coma). */
    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:3000}") String origins) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    // Bean para encriptar contraseñas con BCrypt
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
