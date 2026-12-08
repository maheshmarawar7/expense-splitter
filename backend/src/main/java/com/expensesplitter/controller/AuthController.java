package com.expensesplitter.controller;

import com.expensesplitter.dto.AuthRequest;
import com.expensesplitter.dto.AuthResponse;
import com.expensesplitter.dto.RegisterRequest;
import com.expensesplitter.entity.User;
import com.expensesplitter.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * AuthController - handles user registration and login REST APIs.
 *
 * Endpoints:
 *   POST /api/auth/register - create a new account
 *   POST /api/auth/login    - authenticate and get JWT token
 *
 * @CrossOrigin(origins = "*") allows the React frontend (running on port 5173)
 * to call these endpoints from a different port.
 */
@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Register a new user.
     * Request body: { "username": "rahul", "email": "rahul@example.com", "password": "pass123", "fullName": "Rahul Sharma" }
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            User user = userService.register(
                    request.getUsername(),
                    request.getEmail(),
                    request.getPassword(),
                    request.getFullName()
            );

            return ResponseEntity.ok(Map.of(
                    "message", "User registered successfully",
                    "userId", user.getId(),
                    "username", user.getUsername()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Login and receive a JWT token.
     * Request body: { "username": "rahul", "password": "pass123" }
     * Response: { "token": "eyJ...", "username": "rahul", ... }
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        try {
            String token = userService.login(request.getUsername(), request.getPassword());

            User user = userService.findByUsername(request.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            return ResponseEntity.ok(new AuthResponse(
                    token,
                    user.getUsername(),
                    user.getEmail(),
                    user.getFullName(),
                    user.getId()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
