package com.minlight.music;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class MinlightMusicApplication {

    public static void main(String[] args) {
        SpringApplication.run(MinlightMusicApplication.class, args);
    }
}