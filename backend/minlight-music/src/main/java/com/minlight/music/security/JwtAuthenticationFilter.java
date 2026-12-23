
package com.minlight.music.security;

import com.minlight.music.entity.User;
import com.minlight.music.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

            logger.info("REQUEST METHOD: {}", request.getMethod());
            logger.info("REQUEST URL: {}", request.getRequestURI());
            logger.info("AUTH HEADER PRESENT: {}", authHeader != null);
            logger.info("BEARER TOKEN PRESENT: {}",
                    authHeader != null && authHeader.startsWith("Bearer "));

            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                logger.warn("Request continuing without JWT authentication");
                filterChain.doFilter(request, response);
                return;
            }

        String token = authHeader.substring(7).trim();

        try {
            String email = jwtService.extractEmail(token);

            logger.info("JWT validated for user: {}", email);

            if (SecurityContextHolder.getContext()
                    .getAuthentication() == null) {

                User user = userRepository.findByEmail(email)
                        .filter(userEntity -> userEntity.isEnabled())
                        .orElse(null);

                if (user == null) {
                    logger.warn("User not found or disabled: {}", email);
                } else {

                    List<SimpleGrantedAuthority> authorities =
                            user.getRoles().stream()
                                    .map(role -> new SimpleGrantedAuthority(
                                            "ROLE_" + role.getName()))
                                    .toList();

                    logger.info("User authorities: {}", authorities);

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    user.getEmail(),
                                    null,
                                    authorities);

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    logger.info("Authentication established: {}",
                            authentication.isAuthenticated());
                }
            }

        } catch (Exception exception) {
            logger.error("JWT authentication failed: {}",
                    exception.getMessage(), exception);

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}
