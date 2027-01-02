package com.minlight.music.service;

import com.minlight.music.dto.*;
import com.minlight.music.entity.*;
import com.minlight.music.enums.SongStatus;
import com.minlight.music.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class PlaylistService {
    private final PlaylistRepository playlists;
    private final PlaylistSongRepository items;
    private final SongRepository songs;
    private final LibraryUserService users;

    public PlaylistService(PlaylistRepository playlists, PlaylistSongRepository items, SongRepository songs,
            LibraryUserService users) {
        this.playlists = playlists;
        this.items = items;
        this.songs = songs;
        this.users = users;
    }

    @Transactional
    public PlaylistResponse create(PlaylistRequest req) {
        Playlist p = new Playlist();
        p.setName(req.getName().trim());
        p.setDescription(req.getDescription());
        p.setCoverImage(req.getCoverImage());
        p.setUser(users.getCurrentUser());
        return map(playlists.save(p));
    }

    @Transactional(readOnly = true)
    public List<PlaylistResponse> getMine() {
        return playlists.findByUserIdOrderByCreatedAtDesc(users.getCurrentUser().getId()).stream().map(this::map)
                .toList();
    }

    @Transactional(readOnly = true)
    public PlaylistResponse getOne(Long id) {
        return map(owned(id));
    }

    @Transactional
    public PlaylistResponse update(Long id, PlaylistRequest req) {
        Playlist p = owned(id);
        p.setName(req.getName().trim());
        p.setDescription(req.getDescription());
        p.setCoverImage(req.getCoverImage());
        return map(playlists.save(p));
    }

    @Transactional
    public void delete(Long id) {
        playlists.delete(owned(id));
    }

    @Transactional
    public PlaylistResponse addSong(Long id, Long songId) {
        Playlist p = owned(id);
        Song s = songs.findById(songId).orElseThrow(() -> new IllegalArgumentException("Song not found"));
        if (s.getStatus() != SongStatus.APPROVED)
            throw new IllegalArgumentException("Only approved songs can be added to playlists");
        if (items.existsByPlaylistIdAndSongId(id, songId))
            throw new IllegalArgumentException("Song is already in this playlist");
        PlaylistSong ps = new PlaylistSong();
        ps.setPlaylist(p);
        ps.setSong(s);
        items.save(ps);
        return map(p);
    }

    @Transactional
    public PlaylistResponse removeSong(Long id, Long songId) {
        Playlist p = owned(id);
        if (!items.existsByPlaylistIdAndSongId(id, songId))
            throw new IllegalArgumentException("Song not found in this playlist");
        items.deleteByPlaylistIdAndSongId(id, songId);
        return map(p);
    }

    private Playlist owned(Long id) {
        return playlists.findByIdAndUserId(id, users.getCurrentUser().getId())
                .orElseThrow(() -> new IllegalArgumentException("Playlist not found"));
    }


    @Transactional(readOnly = true)
    public Page<PlaylistResponse> getMinePage(Pageable pageable) { return playlists.findByUserIdOrderByCreatedAtDesc(users.getCurrentUser().getId(), pageable).map(this::map); }

    private PlaylistResponse map(Playlist p) {
        PlaylistResponse r = new PlaylistResponse();
        r.setId(p.getId());
        r.setName(p.getName());
        r.setDescription(p.getDescription());
        r.setCoverImage(p.getCoverImage());
        r.setCreatedAt(p.getCreatedAt());
        r.setUpdatedAt(p.getUpdatedAt());
        List<SongResponse> list = items.findByPlaylistIdOrderByAddedAtAsc(p.getId()).stream()
                .map(x -> songMap(x.getSong())).toList();
        r.setSongs(list);
        r.setSongCount(list.size());
        return r;
    }

    private SongResponse songMap(Song s) {
        SongResponse r = new SongResponse();
        r.setId(s.getId());
        r.setTitle(s.getTitle());
        r.setArtistName(s.getArtistName());
        r.setAudioUrl(s.getAudioUrl());
        r.setCoverImage(s.getCoverImage());
        r.setDurationSeconds(s.getDurationSeconds());
        r.setStatus(s.getStatus());
        if (s.getAlbum() != null) {
            r.setAlbumId(s.getAlbum().getId());
            r.setAlbumTitle(s.getAlbum().getTitle());
        }
        if (s.getGenre() != null) {
            r.setGenreId(s.getGenre().getId());
            r.setGenreName(s.getGenre().getName());
        }
        return r;
    }
}
