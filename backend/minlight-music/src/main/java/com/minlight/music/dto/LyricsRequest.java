package com.minlight.music.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LyricsRequest {
    @Size(max = 20000, message = "Lyrics cannot exceed 20000 characters")
    private String lyrics;
}
