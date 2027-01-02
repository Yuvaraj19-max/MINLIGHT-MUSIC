package com.minlight.music.service;

import com.minlight.music.entity.User;
import com.minlight.music.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class LibraryUserService {
  private final UserRepository userRepository;

  public LibraryUserService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  public User getCurrentUser() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal()))
      throw new IllegalStateException("Authenticated user not found");
    return userRepository.findByEmail(auth.getName())
        .orElseThrow(() -> new IllegalArgumentException("User not found"));
  }
}
