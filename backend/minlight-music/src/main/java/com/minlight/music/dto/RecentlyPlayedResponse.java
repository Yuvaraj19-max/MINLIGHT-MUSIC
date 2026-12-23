package com.minlight.music.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class RecentlyPlayedResponse {
    private Long songId;
    private String title;
    private String artistName;
    private String audioUrl;
    private String coverImage;
    private Integer durationSeconds;
    private Integer playCount;
    private LocalDateTime lastPlayedAt;
}
