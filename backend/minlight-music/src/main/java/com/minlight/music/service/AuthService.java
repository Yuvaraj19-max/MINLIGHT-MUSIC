
package com.minlight.music.service;

import com.minlight.music.exception.EmailAlreadyExistsException;
import com.minlight.music.exception.InvalidCredentialsException;
import com.minlight.music.exception.AccountDisabledException;
import com.minlight.music.dto.LoginRequest;
import com.minlight.music.dto.LoginResponse;
import com.minlight.music.dto.RegisterRequest;
import com.minlight.music.dto.UserResponse;
import com.minlight.music.entity.Role;
import com.minlight.music.entity.User;
import com.minlight.music.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Locale;

@Service
public class AuthService {

    private final UserService userService;
    private final RoleService roleService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserService userService,
            RoleService roleService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userService = userService;
        this.roleService = roleService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request){

        String email = request.getEmail() .trim().toLowerCase(Locale.ROOT);
                if (userService.emailExists(email)) {
                throw new EmailAlreadyExistsException("Email is already registered");
        }

        Role userRole = roleService.findByName("USER").orElseGet(() -> {
                    Role role = new Role();
                    role.setName("USER");
                    return roleService.saveRole(role);
                });

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        user.setRoles(new HashSet<>());
        user.getRoles().add(userRole);

        User savedUser = userService.saveUser(user);

        return new UserResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail());
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

                               User user = userService.findByEmail(email)
            .orElseThrow(() -> new InvalidCredentialsException(
                    "Invalid email or password"));

    if (!passwordEncoder.matches(
            request.getPassword(), user.getPassword())) {

        throw new InvalidCredentialsException(
                "Invalid email or password");
    }

        if (!user.isEnabled()) {
            throw new AccountDisabledException(
                    "Your account is disabled");
        }

        String token = jwtService.generateToken(user.getEmail());

        return new LoginResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail());
    }
}
