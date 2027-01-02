package com.minlight.music.config;

import com.minlight.music.entity.Role;
import com.minlight.music.entity.User;
import com.minlight.music.repository.RoleRepository;
import com.minlight.music.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Locale;

@Component
public class AdminAccountInitializer implements ApplicationRunner {
    private final UserRepository users;
    private final RoleRepository roles;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.name:MINLIGHT ADMIN}")
    private String adminName;

    public AdminAccountInitializer(UserRepository users, RoleRepository roles, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.roles = roles;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.length() < 12) {
            return;
        }
        String email = adminEmail.trim().toLowerCase(Locale.ROOT);
        Role adminRole = roles.findByName("ADMIN").orElseGet(() -> {
            Role role = new Role();
            role.setName("ADMIN");
            return roles.save(role);
        });
        User user = users.findByEmail(email).orElseGet(() -> {
            User created = new User();
            created.setName(adminName.trim());
            created.setEmail(email);
            created.setPassword(passwordEncoder.encode(adminPassword));
            created.setRoles(new HashSet<>());
            return created;
        });
        user.getRoles().add(adminRole);
        user.setEnabled(true);
        users.save(user);
    }
}
