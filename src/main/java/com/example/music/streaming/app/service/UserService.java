package com.example.music.streaming.app.service;

import com.example.music.streaming.app.dto.LoginRequest;
import com.example.music.streaming.app.dto.LoginResponse;
import com.example.music.streaming.app.dto.RegisterRequest;
import com.example.music.streaming.app.entity.User;
import com.example.music.streaming.app.repository.UserRepository;
import com.example.music.streaming.app.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;   // ✅ Inject instance

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    // ================= REGISTER =================
    public User register(RegisterRequest request) {

        User user = new User();
        user.setEmail(request.getEmail());
        user.setUsername(request.getUsername());
        user.setRole("ROLE_USER"); // ✅ default role
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        return userRepository.save(user);
    }

    // ================= LOGIN =================
    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole()); // ✅ instance method

        // Update LoginResponse to include email, username, role if needed
        return new LoginResponse(token, user.getEmail(), user.getUsername(), user.getRole());
    }

    // ================= LOGIN GOOGLE =================
    public LoginResponse loginGoogle(String email, String name) {

        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(email);
                    newUser.setUsername(name);
                    newUser.setRole("ROLE_USER");
                    newUser.setPassword(""); // Google users have no password
                    return userRepository.save(newUser);
                });

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        return new LoginResponse(token, user.getEmail(), user.getUsername(), user.getRole());
    }
}