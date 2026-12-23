package com.minlight.music.service;

import com.minlight.music.dto.RecentlyPlayedResponse;
import com.minlight.music.entity.*;
import com.minlight.music.enums.SongStatus;
import com.minlight.music.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RecentlyPlayedService {
    private final RecentlyPlayedRepository history;
    private final SongRepository songs;
    private final LibraryUserService users;

    public RecentlyPlayedService(RecentlyPlayedRepository history, SongRepository songs, LibraryUserService users) {
        this.history = history;
        this.songs = songs;
        this.users = users;
    }

    @Transactional
    public RecentlyPlayedResponse recordPlayback(Long songId) {
        User user = users.getCurrentUser();
        Song song = songs.findById(songId).orElseThrow(() -> new IllegalArgumentException("Song not found"));
        if (song.getStatus() != SongStatus.APPROVED)
            throw new IllegalArgumentException("Only approved songs can be played");
        RecentlyPlayed r = history.findByUserIdAndSongId(user.getId(), songId).orElseGet(() -> {
            RecentlyPlayed n = new RecentlyPlayed();
            n.setUser(user);
            n.setSong(song);
            n.setPlayCount(0);
            return n;
        });
        r.setPlayCount(r.getPlayCount() + 1);
        r.setLastPlayedAt(LocalDateTime.now());
        return map(history.save(r));
    }

    @Transactional(readOnly = true)
    public List<RecentlyPlayedResponse> getHistory() {
        return history.findByUserIdOrderByLastPlayedAtDesc(users.getCurrentUser().getId()).stream().map(this::map)
                .toList();
    }

    @Transactional
    public void clearHistory() {
        history.deleteByUserId(users.getCurrentUser().getId());
    }


    @Transactional(readOnly = true)
    public Page<RecentlyPlayedResponse> getHistoryPage(Pageable pageable) { return history.findByUserIdOrderByLastPlayedAtDesc(users.getCurrentUser().getId(), pageable).map(this::map); }

    private RecentlyPlayedResponse map(RecentlyPlayed r) {
        Song s = r.getSong();
        RecentlyPlayedResponse x = new RecentlyPlayedResponse();
        x.setSongId(s.getId());
        x.setTitle(s.getTitle());
        x.setArtistName(s.getArtistName());
        x.setAudioUrl(s.getAudioUrl());
        x.setCoverImage(s.getCoverImage());
        x.setDurationSeconds(s.getDurationSeconds());
        x.setPlayCount(r.getPlayCount());
        x.setLastPlayedAt(r.getLastPlayedAt());
        return x;
    }
}
