package com.minlight.music.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FeedbackRequest(
        @NotBlank @Size(max = 120) String relationshipToYuvaraj,
        @NotBlank @Size(max = 2000) String comment) {
}
