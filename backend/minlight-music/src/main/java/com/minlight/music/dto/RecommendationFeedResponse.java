package com.minlight.music.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class RecommendationFeedResponse {
    private List<RecommendedSongResponse> recommendations;
    private List<String> topGenres;
    private List<String> topArtists;
    private int likedSongCount;
    private int listeningHistoryCount;
    private boolean personalized;
    private String message;
}
