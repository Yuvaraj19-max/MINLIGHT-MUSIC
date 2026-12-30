package com.minlight.music.security;

import java.util.List;
import java.util.Arrays;
import org.springframework.beans.factory.annotation.Value;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.cors.allowed-origins:http://localhost:5173,http://localhost:3000}")
    private String allowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                Arrays.stream(allowedOrigins.split(","))
                        .map(String::trim)
                        .filter(origin -> !origin.isEmpty())
                        .toList());

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type", "Accept"));

        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                .csrf(csrf -> csrf.disable())
                .formLogin(formLogin -> formLogin.disable())
                .httpBasic(httpBasic -> httpBasic.disable())

                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()

                        // Public authentication APIs and API documentation
                        .requestMatchers(
                                "/api/auth/register",
                                "/api/auth/login",
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html")
                        .permitAll()

                        // Authenticated users and admins may submit songs.
                        // Submitted songs are saved as PENDING; admins approve them.
                        .requestMatchers(HttpMethod.POST, "/api/songs")
                        .authenticated()

                        .requestMatchers(HttpMethod.PUT, "/api/songs/*/approve")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.PUT, "/api/songs/*/reject")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/songs/pending",
                                "/api/songs/pending/page")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.PUT, "/api/songs/*/lyrics", "/api/songs/*/youtube")
                        .authenticated()

                        .requestMatchers(HttpMethod.DELETE, "/api/songs/*")
                        .authenticated()

                        .requestMatchers(HttpMethod.GET, "/api/songs/my-submissions")
                        .authenticated()

                        .requestMatchers(HttpMethod.GET, "/api/songs/*/audio")
                        .permitAll()

                        // Public song browsing
                        .requestMatchers(HttpMethod.GET, "/api/songs/**")
                        .permitAll()

                        // Admin-only user management// Public Audius track details
                        .requestMatchers(HttpMethod.GET, "/api/audius/**")
                        .permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/youtube/**").permitAll()

                        // Admin-only genre management
                        .requestMatchers(HttpMethod.POST, "/api/genres")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.DELETE, "/api/genres/*")
                        .hasRole("ADMIN")

                        // Public genre browsing
                        .requestMatchers(HttpMethod.GET, "/api/genres/**")
                        .permitAll()

                        // Admin-only album management
                        .requestMatchers(HttpMethod.POST, "/api/albums")
                        .hasRole("ADMIN")

                        .requestMatchers(HttpMethod.DELETE, "/api/albums/*")
                        .hasRole("ADMIN")

                        // Public album browsing
                        .requestMatchers(HttpMethod.GET, "/api/albums/**")
                        .permitAll()

                        // Personalized recommendations are account-specific.
                        .requestMatchers("/api/recommendations/**")
                        .authenticated()

                        // User Library APIs - authentication required
                        .requestMatchers("/api/favorites/**")
                        .authenticated()

                        .requestMatchers("/api/recently-played/**")
                        .authenticated()

                        .requestMatchers("/api/playlists/**")
                        .authenticated()

                        // Direct audio file access is blocked
                        .requestMatchers(HttpMethod.GET, "/uploads/audio/**")
                        .denyAll()

                        // Cover images remain public
                        .requestMatchers(HttpMethod.GET, "/uploads/covers/**")
                        .permitAll()

                        // File uploads - authentication required
                        .requestMatchers(HttpMethod.POST, "/api/uploads/**")
                        .authenticated()

                        // All remaining APIs require authentication
                        .anyRequest().authenticated())

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
