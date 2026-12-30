package com.minlight.music.service;

import com.minlight.music.dto.RecommendationFeedResponse;
import com.minlight.music.dto.RecommendedSongResponse;
import com.minlight.music.dto.SongResponse;
import com.minlight.music.entity.Favorite;
import com.minlight.music.entity.Genre;
import com.minlight.music.entity.RecentlyPlayed;
import com.minlight.music.entity.Song;
import com.minlight.music.entity.User;
import com.minlight.music.enums.SongStatus;
import com.minlight.music.repository.FavoriteRepository;
import com.minlight.music.repository.RecentlyPlayedRepository;
import com.minlight.music.repository.SongRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private static final int DEFAULT_LIMIT = 24;
    private static final int MAX_LIMIT = 50;
    private static final int RECENT_EXCLUSION_DAYS = 7;
    private static final int HISTORY_WINDOW_DAYS = 90;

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
    public RecommendationFeedResponse getRecommendations(Integer requestedLimit) {
        int limit = requestedLimit == null ? DEFAULT_LIMIT
                : Math.max(1, Math.min(requestedLimit, MAX_LIMIT));

        User user = users.getCurrentUser();
        Long userId = user.getId();
        LocalDateTime now = LocalDateTime.now();

        List<Favorite> favorites =
                favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<RecentlyPlayed> history =
                recentlyPlayedRepository.findByUserIdAndLastPlayedAtAfterOrderByLastPlayedAtDesc(
                        userId, now.minusDays(HISTORY_WINDOW_DAYS));
        List<Song> approvedSongs = songRepository.findByStatus(SongStatus.APPROVED);

        Set<Long> favoriteSongIds = new HashSet<>();
        Set<Long> recentlyPlayedSongIds = new HashSet<>();
        Map<Long, Integer> genreScores = new HashMap<>();
        Map<Long, String> genreNames = new HashMap<>();
        Map<String, Integer> artistScores = new HashMap<>();
        Map<String, String> artistNames = new HashMap<>();
        Map<Long, Integer> albumScores = new HashMap<>();
        Map<Long, Integer> historicalPlayCounts = new HashMap<>();

        for (Favorite favorite : favorites) {
            Song song = favorite.getSong();
            if (song == null || song.getId() == null) continue;

            favoriteSongIds.add(song.getId());
            addPreference(song, 18, 14, 7,
                    genreScores, genreNames, artistScores, artistNames, albumScores);
        }

        for (RecentlyPlayed played : history) {
            Song song = played.getSong();
            if (song == null || song.getId() == null) continue;

            int playCount = Math.max(1, Math.min(
                    played.getPlayCount() == null ? 1 : played.getPlayCount(), 20));
            int daysAgo = played.getLastPlayedAt() == null ? 90
                    : (int) Math.max(0, ChronoUnit.DAYS.between(played.getLastPlayedAt(), now));
            int recencyMultiplier = daysAgo <= 7 ? 3 : daysAgo <= 30 ? 2 : 1;

            addPreference(song,
                    playCount * 3 * recencyMultiplier,
                    playCount * 2 * recencyMultiplier,
                    playCount * recencyMultiplier,
                    genreScores, genreNames, artistScores, artistNames, albumScores);

            historicalPlayCounts.merge(song.getId(), playCount, Integer::sum);
            if (daysAgo <= RECENT_EXCLUSION_DAYS) {
                recentlyPlayedSongIds.add(song.getId());
            }
        }

        List<ScoredSong> scored = new ArrayList<>();
        for (Song song : approvedSongs) {
            if (song.getId() == null || favoriteSongIds.contains(song.getId())
                    || recentlyPlayedSongIds.contains(song.getId())) {
                continue;
            }

            int score = scoreSong(song, genreScores, artistScores, albumScores, now);
            String reason = buildReason(song, genreScores, genreNames,
                    artistScores, artistNames, albumScores, now);
            scored.add(new ScoredSong(song, score, reason));
        }

        // If every eligible track was played very recently, relax only the recent-play
        // exclusion. Liked songs remain excluded so the feed continues to discover music.
        if (scored.isEmpty()) {
            for (Song song : approvedSongs) {
                if (song.getId() == null || favoriteSongIds.contains(song.getId())) continue;
                int score = scoreSong(song, genreScores, artistScores, albumScores, now)
                        - historicalPlayCounts.getOrDefault(song.getId(), 0) * 3;
                scored.add(new ScoredSong(song, score,
                        buildReason(song, genreScores, genreNames, artistScores,
                                artistNames, albumScores, now)));
            }
        }

        scored.sort(Comparator
                .comparingInt(ScoredSong::score).reversed()
                .thenComparing((ScoredSong item) -> item.song().getCreatedAt(),
                        Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(item -> item.song().getId()));

        List<ScoredSong> diversified = diversify(scored, limit);
        List<RecommendedSongResponse> recommendations = diversified.stream()
                .map(item -> new RecommendedSongResponse(mapToResponse(item.song()), item.reason()))
                .toList();

        RecommendationFeedResponse response = new RecommendationFeedResponse();
        response.setRecommendations(recommendations);
        response.setTopGenres(topNames(genreScores, genreNames, 3));
        response.setTopArtists(topNames(artistScores, artistNames, 3));
        response.setLikedSongCount(favoriteSongIds.size());
        response.setListeningHistoryCount(history.size());
        response.setPersonalized(!favoriteSongIds.isEmpty() || !history.isEmpty());
        response.setMessage(response.isPersonalized()
                ? "Picked from your favorites and recent listening habits."
                : "Start listening and liking songs to make these picks more personal.");
        return response;
    }

    private void addPreference(
            Song song,
            int genreWeight,
            int artistWeight,
            int albumWeight,
            Map<Long, Integer> genreScores,
            Map<Long, String> genreNames,
            Map<String, Integer> artistScores,
            Map<String, String> artistNames,
            Map<Long, Integer> albumScores) {

        Genre genre = song.getGenre();
        if (genre != null && genre.getId() != null) {
            genreScores.merge(genre.getId(), genreWeight, Integer::sum);
            genreNames.putIfAbsent(genre.getId(), genre.getName());
        }

        String artistKey = normalize(song.getArtistName());
        if (!artistKey.isEmpty()) {
            artistScores.merge(artistKey, artistWeight, Integer::sum);
            artistNames.putIfAbsent(artistKey, song.getArtistName().trim());
        }

        if (song.getAlbum() != null && song.getAlbum().getId() != null) {
            albumScores.merge(song.getAlbum().getId(), albumWeight, Integer::sum);
        }
    }

    private int scoreSong(
            Song song,
            Map<Long, Integer> genreScores,
            Map<String, Integer> artistScores,
            Map<Long, Integer> albumScores,
            LocalDateTime now) {

        int score = 1; // A small discovery baseline keeps the feed useful for new users.
        if (song.getGenre() != null && song.getGenre().getId() != null) {
            score += genreScores.getOrDefault(song.getGenre().getId(), 0);
        }
        score += artistScores.getOrDefault(normalize(song.getArtistName()), 0);
        if (song.getAlbum() != null && song.getAlbum().getId() != null) {
            score += albumScores.getOrDefault(song.getAlbum().getId(), 0);
        }

        if (song.getCreatedAt() != null) {
            long ageDays = Math.max(0, ChronoUnit.DAYS.between(song.getCreatedAt(), now));
            if (ageDays <= 30) score += 8;
            else if (ageDays <= 90) score += 3;
        }
        return score;
    }

    private String buildReason(
            Song song,
            Map<Long, Integer> genreScores,
            Map<Long, String> genreNames,
            Map<String, Integer> artistScores,
            Map<String, String> artistNames,
            Map<Long, Integer> albumScores,
            LocalDateTime now) {

        int genreScore = song.getGenre() == null || song.getGenre().getId() == null
                ? 0 : genreScores.getOrDefault(song.getGenre().getId(), 0);
        String artistKey = normalize(song.getArtistName());
        int artistScore = artistScores.getOrDefault(artistKey, 0);

        if (genreScore > 0 && artistScore > 0) {
            return "Matches your taste in " + genreNames.get(song.getGenre().getId())
                    + " and " + artistNames.get(artistKey);
        }
        if (genreScore > 0) {
            return "Because you enjoy " + genreNames.get(song.getGenre().getId());
        }
        if (artistScore > 0) {
            return "More from " + artistNames.get(artistKey);
        }
        if (song.getAlbum() != null && song.getAlbum().getId() != null
                && albumScores.getOrDefault(song.getAlbum().getId(), 0) > 0) {
            return "From an album connected to your listening";
        }
        if (song.getCreatedAt() != null
                && !song.getCreatedAt().isBefore(now.minusDays(30))) {
            return "Recently added";
        }
        return "A fresh discovery for you";
    }

    private List<ScoredSong> diversify(List<ScoredSong> sorted, int limit) {
        List<ScoredSong> result = new ArrayList<>();
        Set<Long> usedIds = new HashSet<>();
        Map<String, Integer> artistCounts = new HashMap<>();
        Map<Long, Integer> genreCounts = new HashMap<>();

        for (ScoredSong item : sorted) {
            if (result.size() >= limit) break;
            Song song = item.song();
            String artist = normalize(song.getArtistName());
            Long genreId = song.getGenre() == null ? null : song.getGenre().getId();
            if (artistCounts.getOrDefault(artist, 0) >= 2) continue;
            if (genreId != null && genreCounts.getOrDefault(genreId, 0) >= 5) continue;

            result.add(item);
            usedIds.add(song.getId());
            artistCounts.merge(artist, 1, Integer::sum);
            if (genreId != null) genreCounts.merge(genreId, 1, Integer::sum);
        }

        // Fill remaining slots when the catalogue is too concentrated for the diversity caps.
        if (result.size() < limit) {
            for (ScoredSong item : sorted) {
                if (result.size() >= limit) break;
                if (usedIds.add(item.song().getId())) result.add(item);
            }
        }
        return result;
    }

    private <K> List<String> topNames(
            Map<K, Integer> scores, Map<K, String> names, int limit) {
        return scores.entrySet().stream()
                .sorted((left, right) -> Integer.compare(right.getValue(), left.getValue()))
                .limit(limit)
                .map(entry -> names.get(entry.getKey()))
                .filter(name -> name != null && !name.isBlank())
                .collect(Collectors.toList());
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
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

    private record ScoredSong(Song song, int score, String reason) {}
}
