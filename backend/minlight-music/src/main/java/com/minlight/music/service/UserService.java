
package com.minlight.music.service;

import com.minlight.music.dto.ChangePasswordRequest;
import com.minlight.music.dto.UpdateProfileRequest;
import com.minlight.music.entity.User;
import com.minlight.music.exception.PasswordMismatchException;
import com.minlight.music.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,PasswordEncoder passwordEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
}

    @Transactional
    public User saveUser(User user) {
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Transactional(readOnly = true)
    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    @Transactional(readOnly = true)
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    @Transactional
    public User updateProfile(String email, UpdateProfileRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        user.setName(request.getName().trim());
        user.setProfileImage(request.getProfileImage());

        return userRepository.save(user);
    }
        
@Transactional
public void changePassword(String email, ChangePasswordRequest request) {

    User user = userRepository.findByEmail(email)
            .orElseThrow(() ->
                    new IllegalArgumentException("User not found"));

    if (!passwordEncoder.matches(
            request.getCurrentPassword(), user.getPassword())) {
        throw new PasswordMismatchException(
                "Current password is incorrect");
    }

    if (!request.getNewPassword().equals(request.getConfirmPassword())) {
        throw new PasswordMismatchException(
                "New password and confirm password do not match");
    }

    if (passwordEncoder.matches(
            request.getNewPassword(), user.getPassword())) {
        throw new PasswordMismatchException(
                "New password must be different from current password");
    }

    user.setPassword(passwordEncoder.encode(request.getNewPassword()));

    userRepository.save(user);
}


}
