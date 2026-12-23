
package com.minlight.music.controller;

import com.minlight.music.dto.ChangePasswordRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PutMapping;
import com.minlight.music.dto.UpdateProfileRequest;
import com.minlight.music.dto.UserProfileResponse;
import com.minlight.music.entity.User;
import com.minlight.music.repository.UserRepository;
import com.minlight.music.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    public UserController(UserRepository userRepository, UserService userService) {
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(
            Authentication authentication) {

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
            .filter(candidate -> candidate.isEnabled())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        UserProfileResponse response = new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getProfileImage(),
                user.getRoles().stream()
                        .map(role -> role.getName())
                        .collect(Collectors.toSet())
        );

        return ResponseEntity.ok(response);
    }

@PutMapping("/me")
public ResponseEntity<UserProfileResponse> updateProfile(
        @Valid @RequestBody UpdateProfileRequest request,
        Authentication authentication) {

    String email = authentication.getName();

    User updatedUser = userService.updateProfile(email, request);

    UserProfileResponse response = new UserProfileResponse(
            updatedUser.getId(),
            updatedUser.getName(),
            updatedUser.getEmail(),
            updatedUser.getProfileImage(),
            updatedUser.getRoles().stream()
                    .map(role -> role.getName())
                    .collect(Collectors.toSet())
    );

    return ResponseEntity.ok(response);
}


@PutMapping("/me/change-password")
public ResponseEntity<Map<String, String>> changePassword(
        @Valid @RequestBody ChangePasswordRequest request,
        Authentication authentication) {

    String email = authentication.getName();
    userService.changePassword(email, request);
    return ResponseEntity.ok(Map.of("message", "Password changed successfully")
    );
}

}
