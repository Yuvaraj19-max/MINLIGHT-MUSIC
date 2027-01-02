package com.minlight.music.dto;

import java.time.LocalDateTime;

public record FeedbackResponse(
        Long id,
        Long userId,
        String userName,
        String userEmail,
        String relationshipToYuvaraj,
        String comment,
        LocalDateTime createdAt) {
}
