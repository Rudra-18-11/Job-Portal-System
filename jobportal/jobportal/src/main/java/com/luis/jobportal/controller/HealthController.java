package com.luis.jobportal.controller;

import java.time.Instant;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @GetMapping("/")
    public Map<String, Object> root() {
        return Map.of(
                "service", "jobportal-api",
                "status", "UP",
                "frontendUrl", "http://localhost:5173",
                "endpoints", Map.of(
                        "health", "/api/health",
                        "jobs", "/api/jobs",
                        "login", "/api/auth/login",
                        "register", "/api/auth/register"
                )
        );
    }

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "jobportal-api",
                "timestamp", Instant.now()
        );
    }
}
