
package com.minlight.music.dto;

import com.minlight.music.enums.SongStatus;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class SongResponse {

    private Long id;

    private String title;

    private String artistName;

    private String audioUrl;

    private String coverImage;

    private Integer durationSeconds;

    private Long albumId;

    private String albumTitle;

    private Long genreId;

    private String genreName;

    private SongStatus status;

    private String description;

    private String lyrics;

    private String youtubeVideoId;
}
