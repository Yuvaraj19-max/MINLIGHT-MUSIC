
package com.minlight.music.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SongRequest {

    @NotBlank(message = "Song title is required")
    @Size(max = 150, message = "Title cannot exceed 150 characters")
    private String title;

    @NotBlank(message = "Artist name is required")
    @Size(max = 150, message = "Artist name cannot exceed 150 characters")
    private String artistName;

    @Size(max = 2000, message = "Description cannot exceed 2000 characters")
    private String description;

    @NotBlank(message = "Audio URL is required")
    @Size(max = 1000, message = "Audio URL cannot exceed 1000 characters")
    private String audioUrl;

    @Size(max = 500, message = "Cover image URL cannot exceed 500 characters")
    private String coverImage;

    @Size(max = 100000, message = "Lyrics cannot exceed 100000 characters")
    private String lyrics;

    @Size(max = 30, message = "YouTube video ID is invalid")
    private String youtubeVideoId;

    @Positive(message = "Duration must be greater than zero")
    private Integer durationSeconds;

    private Long albumId;

    @NotNull(message = "Genre is required")
    private Long genreId;
}
