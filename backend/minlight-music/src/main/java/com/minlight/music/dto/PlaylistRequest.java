package com.minlight.music.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PlaylistRequest {
    @NotBlank(message = "Playlist name is required")
    @Size(max = 100)
    private String name;
    @Size(max = 500)
    private String description;
    @Size(max = 500)
    private String coverImage;
}
