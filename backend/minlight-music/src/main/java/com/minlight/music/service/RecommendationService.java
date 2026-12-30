
package com.minlight.music.service;

import com.minlight.music.dto.SongResponse;
import com.minlight.music.entity.Favorite;
import com.minlight.music.entity.RecentlyPlayed;
import com.minlight.music.entity.Song;
import com.minlight.music.entity.User;
import com.minlight.music.repository.FavoriteRepository;
import com.minlight.music.repository.RecentlyPlayedRepository;
import com.minlight.music.repository.SongRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class RecommendationService {

    private final FavoriteRepository favoriteRepository;
    private final RecentlyPlayedRepository recentlyPlayedRepository;
    private final SongRepository songRepository;
    private final LibraryUserService users;

    public RecommendationService(
            FavoriteRepository favoriteRepository,
            RecentlyPlayedRepository recentlyPlayedRepository,
            SongRepository songRepository,
            LibraryUserService users) {

        this.favoriteRepository = favoriteRepository;
        this.recentlyPlayedRepository = recentlyPlayedRepository;
        this.songRepository = songRepository;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<SongResponse> getRecommendations() {

        User user = users.getCurrentUser();
        Long userId = user.getId();

        List<Favorite> favorites =
                favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId);

        List<RecentlyPlayed> history =
                recentlyPlayedRepository.findByUserIdOrderByLastPlayedAtDesc(userId);

        List<Song> approvedSongs =
                songRepository.findApprovedSongsNative();

        Set<Long> favoriteSongIds = new HashSet<>();

        Map<Long, Integer> genreScores = new HashMap<>();
        Map<String, Integer> artistScores = new HashMap<>();

        // Learn preferences from liked songs.
        for (Favorite favorite : favorites) {

            Song song = favorite.getSong();

            favoriteSongIds.add(song.getId());

            if (song.getGenre() != null) {
                Long genreId = song.getGenre().getId();
                genreScores.merge(genreId, 10, (left, right) -> left + right);
            }

            String artist = normalize(song.getArtistName());

            if (!artist.isEmpty()) {
                artistScores.put(artist, artistScores.getOrDefault(artist, 0) + 7);
            }
        }

        // Learn preferences from listening history.
        Set<Long> playedSongIds = new HashSet<>();

        for (RecentlyPlayed played : history) {

            Song song = played.getSong();

            playedSongIds.add(song.getId());

            int playCount = Math.min(
                    played.getPlayCount() == null
                            ? 1
                            : played.getPlayCount(),
                    10
            );

            if (song.getGenre() != null) {
                genreScores.merge(
                        song.getGenre().getId(),
                        playCount * 2,
                        (left, right) -> Integer.valueOf(
                                left.intValue() + right.intValue()
                        )
                );
            }

            String artist = normalize(song.getArtistName());

            if (!artist.isEmpty()) {
                artistScores.merge(
                        artist,
                        playCount,
                        (left, right) -> Integer.valueOf(
                                left.intValue() + right.intValue()
                        )
                );
            }
        }

        // First prefer songs that the user has never played.
        List<Song> candidates = approvedSongs.stream()
                .filter(song -> !favoriteSongIds.contains(song.getId()))
                .filter(song -> !playedSongIds.contains(song.getId()))
                .toList();

        // If there are no new songs, allow previously played songs.
        if (candidates.isEmpty()) {
            candidates = approvedSongs.stream()
                    .filter(song -> !favoriteSongIds.contains(song.getId()))
                    .toList();
        }

        final Map<Long, Integer> finalGenreScores = genreScores;
        final Map<String, Integer> finalArtistScores = artistScores;

        return candidates.stream()
                .sorted(
                        Comparator
                                .comparingInt((Song song) ->
                                        calculateScore(
                                                song,
                                                finalGenreScores,
                                                finalArtistScores
                                        )
                                )
                                .reversed()
                                .thenComparing(
                                        (Song song) -> song.getCreatedAt(),
                                        Comparator.nullsLast(
                                                Comparator.reverseOrder()
                                        )
                                )
                )
                .map(this::mapToResponse)
                .toList();
    }

    private int calculateScore(
            Song song,
            Map<Long, Integer> genreScores,
            Map<String, Integer> artistScores) {

        int score = 0;

        if (song.getGenre() != null) {
            score += genreScores.getOrDefault(
                    song.getGenre().getId(),
                    0
            );
        }

        String artist = normalize(song.getArtistName());

        score += artistScores.getOrDefault(artist, 0);

        return score;
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase();
    }

    private SongResponse mapToResponse(Song song) {

        SongResponse response = new SongResponse();

        response.setId(song.getId());
        response.setTitle(song.getTitle());
        response.setArtistName(song.getArtistName());
        response.setAudioUrl("/api/songs/" + song.getId() + "/audio");
        response.setCoverImage(song.getCoverImage());
        response.setDurationSeconds(song.getDurationSeconds());
        response.setStatus(song.getStatus());
        response.setDescription(song.getDescription());
        response.setLyrics(song.getLyrics());
        response.setYoutubeVideoId(song.getYoutubeVideoId());

        if (song.getAlbum() != null) {
            response.setAlbumId(song.getAlbum().getId());
            response.setAlbumTitle(song.getAlbum().getTitle());
        }

        if (song.getGenre() != null) {
            response.setGenreId(song.getGenre().getId());
            response.setGenreName(song.getGenre().getName());
        }

        return response;
    }
}
