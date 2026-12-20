package com.projexus.ProjeXus.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Endpoints públicos y mínimos para el hosting:
 *  - /api/health    : el servidor responde (sin tocar la base de datos).
 *  - /api/health/db : además hace una consulta trivial; sirve para mantener activa la base gratuita.
 */
@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final JdbcTemplate jdbc;

    public HealthController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @GetMapping("/db")
    public ResponseEntity<Map<String, String>> healthDb() {
        try {
            jdbc.queryForObject("select 1", Integer.class);
            return ResponseEntity.ok(Map.of("status", "ok", "db", "ok"));
        } catch (Exception e) {
            return ResponseEntity.status(503).body(Map.of("status", "error", "db", "down"));
        }
    }
}
