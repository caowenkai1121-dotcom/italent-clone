package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.User;
import com.italent.repository.UserRepository;
import com.italent.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    public Map<String, Object> login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Invalid username or password"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResourceNotFoundException("Invalid username or password");
        }

        if (user.getEnabled() == null || !user.getEnabled()) {
            throw new ResourceNotFoundException("Account is disabled");
        }

        String token = jwtTokenProvider.generateToken(user.getUsername(), user.getRole());

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("username", user.getUsername());
        result.put("employeeId", user.getEmployeeId());
        result.put("role", user.getRole());
        return result;
    }
}
