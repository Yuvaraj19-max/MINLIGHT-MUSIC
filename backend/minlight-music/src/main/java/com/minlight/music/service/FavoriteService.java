package com.minlight.music.service;

import com.minlight.music.dto.FavoriteResponse;
import com.minlight.music.entity.*;
import com.minlight.music.enums.SongStatus;
import com.minlight.music.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class FavoriteService {
    private final FavoriteRepository favorites;
    private final SongRepository songs;
    private final LibraryUserService users;

    public FavoriteService(FavoriteRepository favorites, SongRepository songs, LibraryUserService users) {
        this.favorites = favorites;
        this.songs = songs;
        this.users = users;
    }

    @Transactional
    public FavoriteResponse addFavorite(Long songId) {
        User user = users.getCurrentUser();
        Song song = approvedSong(songId);
        if (favorites.existsByUserIdAndSongId(user.getId(), songId))
            throw new IllegalArgumentException("Song is already in favorites");
        Favorite f = new Favorite();
        f.setUser(user);
        f.setSong(song);
        return map(favorites.save(f));
    }

    @Transactional(readOnly = true)
    public List<FavoriteResponse> getFavorites() {
        return favorites.findByUserIdOrderByCreatedAtDesc(users.getCurrentUser().getId()).stream().map(this::map)
                .toList();
    }

    @Transactional
    public void removeFavorite(Long songId) {
        Long uid = users.getCurrentUser().getId();
        if (!favorites.existsByUserIdAndSongId(uid, songId))
            throw new IllegalArgumentException("Favorite song not found");
        favorites.deleteByUserIdAndSongId(uid, songId);
    }

    @Transactional(readOnly = true)
    public boolean isFavorite(Long songId) {
        return favorites.existsByUserIdAndSongId(users.getCurrentUser().getId(), songId);
    }

    private Song approvedSong(Long id) {
        Song s = songs.findById(id).orElseThrow(() -> new IllegalArgumentException("Song not found"));
        if (s.getStatus() != SongStatus.APPROVED)
            throw new IllegalArgumentException("Only approved songs can be favorited");
        return s;
    }


    @Transactional(readOnly = true)
    public Page<FavoriteResponse> getFavoritesPage(Pageable pageable) { return favorites.findByUserIdOrderByCreatedAtDesc(users.getCurrentUser().getId(), pageable).map(this::map); }

    private FavoriteResponse map(Favorite f) {
        Song s = f.getSong();
        FavoriteResponse r = new FavoriteResponse();
        r.setId(f.getId());
        r.setSongId(s.getId());
        r.setTitle(s.getTitle());
        r.setArtistName(s.getArtistName());
        r.setAudioUrl(s.getAudioUrl());
        r.setCoverImage(s.getCoverImage());
        r.setDurationSeconds(s.getDurationSeconds());
        r.setFavoritedAt(f.getCreatedAt());
        return r;
    }
}
