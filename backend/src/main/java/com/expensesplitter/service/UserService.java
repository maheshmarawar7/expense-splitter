package com.expensesplitter.service;

import com.expensesplitter.entity.User;
import com.expensesplitter.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * UserService - handles user registration and login business logic.
 *
 * - Register: encrypt password with BCrypt, save user to database
 * - Login: validate credentials, generate JWT token
 */
@Service
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       CustomUserDetailsService userDetailsService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    /**
     * Register a new user.
     * Encrypts the password using BCrypt before saving.
     */
    public User register(String username, String email, String password, String fullName) {
        // Check if username already exists
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already taken: " + username);
        }

        // Check if email already exists
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered: " + email);
        }

        // Encrypt password with BCrypt
        String encodedPassword = passwordEncoder.encode(password);

        // Create and save user
        User user = new User(username, email, encodedPassword, fullName);
        return userRepository.save(user);
    }

    /**
     * Authenticate user and generate JWT token.
     * Returns the token if credentials are valid.
     */
    public String login(String username, String rawPassword) {
        // Load user from database
        org.springframework.security.core.userdetails.UserDetails userDetails =
                userDetailsService.loadUserByUsername(username);

        // Check if password matches (BCrypt comparison)
        if (!passwordEncoder.matches(rawPassword, userDetails.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        // Generate JWT token
        return jwtService.generateToken(userDetails);
    }

    /**
     * Find user by username.
     */
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    /**
     * Find user by ID.
     */
    public User findById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }
}
