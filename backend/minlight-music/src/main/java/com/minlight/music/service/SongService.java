
package com.minlight.music.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import com.minlight.music.dto.SongRequest;
import com.minlight.music.dto.SongResponse;
import com.minlight.music.entity.Album;
import com.minlight.music.entity.Genre;
import com.minlight.music.entity.Song;
import com.minlight.music.enums.SongStatus;
import com.minlight.music.repository.AlbumRepository;
import com.minlight.music.repository.GenreRepository;
import com.minlight.music.repository.SongRepository;
import java.nio.file.Path;
import com.minlight.music.repository.RecentlyPlayedRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.minlight.music.entity.User;
import com.minlight.music.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@Service
public class SongService {

    private final SongRepository songRepository;
    private final GenreRepository genreRepository;
    private final AlbumRepository albumRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final RecentlyPlayedRepository recentlyPlayedRepository;

    public SongService(
            SongRepository songRepository,
            GenreRepository genreRepository,
            AlbumRepository albumRepository,
            UserRepository userRepository,
            FileStorageService fileStorageService,
            RecentlyPlayedRepository recentlyPlayedRepository) {

        this.songRepository = songRepository;
        this.genreRepository = genreRepository;
        this.albumRepository = albumRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
        this.recentlyPlayedRepository = recentlyPlayedRepository;
    }

    @Transactional(readOnly = true)
    public Path getApprovedAudioPath(Long id) {

        Song song = findSongById(id);

        if (song.getStatus() != SongStatus.APPROVED) {
            throw new IllegalArgumentException("Song not found");
        }
        return fileStorageService.getAudioPath(song.getAudioUrl());
    }

    @Transactional
    public SongResponse createSong(SongRequest request) {

        Genre genre = genreRepository.findById(request.getGenreId())
                .orElseThrow(() -> new IllegalArgumentException("Genre not found"));

        Album album = null;

        if (request.getAlbumId() != null) {
            album = albumRepository.findById(request.getAlbumId())
                    .orElseThrow(() -> new IllegalArgumentException("Album not found"));
        }

        Song song = new Song();

        song.setTitle(request.getTitle().trim());
        song.setArtistName(request.getArtistName().trim());
        song.setDescription(request.getDescription());
        song.setAudioUrl(request.getAudioUrl().trim());
        song.setCoverImage(request.getCoverImage());
        song.setAudioUrl(
                fileStorageService.normalizeAudioUrl(request.getAudioUrl()));

        song.setCoverImage(
        fileStorageService.normalizeCoverUrl(request.getCoverImage()));
        song.setLyrics(request.getLyrics());
        song.setYoutubeVideoId(request.getYoutubeVideoId());
        song.setDurationSeconds(request.getDurationSeconds());
        song.setGenre(genre);
        song.setAlbum(album);
        song.setSubmittedBy(getAuthenticatedUser());
        song.setStatus(SongStatus.PENDING);

        return mapToResponse(songRepository.save(song));
    }

    @Transactional
    public SongResponse updateLyrics(Long id, String lyrics) {
        Song song = findSongById(id);
        ensureSongOwnerOrAdmin(song);
        if (lyrics != null && lyrics.length() > 100000) {
            throw new IllegalArgumentException("Lyrics cannot exceed 100000 characters");
        }
        song.setLyrics(lyrics == null ? "" : lyrics);
        return mapToResponse(songRepository.save(song));
    }

    @Transactional
    public SongResponse updateYouTubeVideo(Long id, String youtubeVideoId) {
        Song song = findSongById(id);
        ensureSongOwnerOrAdmin(song);
        String cleanedId = youtubeVideoId == null ? "" : youtubeVideoId.trim();
        if (!cleanedId.isEmpty() && !cleanedId.matches("[A-Za-z0-9_-]{11}")) {
            throw new IllegalArgumentException("Invalid YouTube video ID");
        }
        song.setYoutubeVideoId(cleanedId.isEmpty() ? null : cleanedId);
        return mapToResponse(songRepository.save(song));
    }

    private void ensureSongOwnerOrAdmin(Song song) {
        var authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new AccessDeniedException("Authentication is required");
        }

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin)
            return;

        if (isAdmin) {
            return;
        }
        User currentUser = getAuthenticatedUser();

        if (song.getSubmittedBy() == null
                || !song.getSubmittedBy().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Only the song uploader or an admin can modify this song");
        }
    }

    @Transactional(readOnly = true)
    public List<SongResponse> getAllApprovedSongs() {
        return songRepository.findByStatus(SongStatus.APPROVED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public SongResponse getSongById(Long id) {

        Song song = findSongById(id);

        if (song.getStatus() != SongStatus.APPROVED) {
            throw new IllegalArgumentException("Song not found");
        }

        return mapToResponse(song);
    }

    @Transactional(readOnly = true)
    public List<SongResponse> getPendingSongs() {
        return songRepository.findByStatus(SongStatus.PENDING)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public SongResponse updateSongStatus(Long id, SongStatus status) {

        Song song = findSongById(id);

        if (song.getStatus() != SongStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending songs can be approved or rejected");
        }

        if (status != SongStatus.APPROVED &&
                status != SongStatus.REJECTED) {
            throw new IllegalArgumentException(
                    "Invalid song status");
        }

        song.setStatus(status);

        return mapToResponse(songRepository.save(song));
    }

    @Transactional(readOnly = true)
    public List<SongResponse> searchSongsByTitle(String title) {
        return songRepository
                .findByStatusAndTitleContainingIgnoreCase(
                        SongStatus.APPROVED, title)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SongResponse> searchSongsByArtist(String artistName) {
        return songRepository
                .findByStatusAndArtistNameContainingIgnoreCase(
                        SongStatus.APPROVED, artistName)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public void deleteSong(Long id) {

        Song song = findSongById(id);

        ensureSongOwnerOrAdmin(song);

        String audioUrl = song.getAudioUrl();

        // First remove references from recently_played
        recentlyPlayedRepository.deleteBySong_Id(id);

        // Then delete the song from database
        songRepository.delete(song);

        // Delete audio file only after database transaction commits
        org.springframework.transaction.support.TransactionSynchronizationManager
                .registerSynchronization(
                        new org.springframework.transaction.support.TransactionSynchronization() {
                            @Override
                            public void afterCommit() {
                                try {
                                    fileStorageService.deleteAudio(audioUrl);
                                } catch (java.io.IOException e) {
                                    System.err.println(
                                            "Failed to delete audio file: " + e.getMessage());
                                }
                            }
                        });
    }

    @Transactional(readOnly = true)
    public Page<SongResponse> filterApprovedSongs(String title, String artistName, Long genreId, Long albumId,
            Pageable pageable) {
        Specification<Song> spec = (root, query, cb) -> cb.equal(root.get("status"), SongStatus.APPROVED);
        if (title != null && !title.isBlank())
            spec = spec.and(
                    (root, query, cb) -> cb.like(cb.lower(root.get("title")), "%" + title.trim().toLowerCase() + "%"));
        if (artistName != null && !artistName.isBlank())
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("artistName")),
                    "%" + artistName.trim().toLowerCase() + "%"));
        if (genreId != null)
            spec = spec.and((root, query, cb) -> cb.equal(root.get("genre").get("id"), genreId));
        if (albumId != null)
            spec = spec.and((root, query, cb) -> cb.equal(root.get("album").get("id"), albumId));
        return songRepository.findAll(spec, pageable).map(this::mapToResponse);
    }

    @Transactional
    public SongResponse submitSong(SongRequest request) {
        // Keep the legacy method routed through the same ownership-safe flow.
        return createSong(request);
    }

    private User getAuthenticatedUser() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("User must be authenticated to submit a song");
        }

        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }

    private Song findSongById(Long id) {
        return songRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Song not found"));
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

    // Get approved songs with pagination
    @Transactional(readOnly = true)
    public Page<SongResponse> getApprovedSongsPage(Pageable pageable) {

        return songRepository.findByStatus(
                SongStatus.APPROVED, pageable)
                .map(this::mapToResponse);
    }

    // Get pending songs with pagination
    @Transactional(readOnly = true)
    public Page<SongResponse> getPendingSongsPage(Pageable pageable) {

        return songRepository.findByStatus(
                SongStatus.PENDING, pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<SongResponse> getMySubmissions() {

        User user = getAuthenticatedUser();

        return songRepository.findBySubmittedById(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Search songs by title with pagination
    @Transactional(readOnly = true)
    public Page<SongResponse> searchSongsByTitlePage(
            String title, Pageable pageable) {

        return songRepository
                .findByStatusAndTitleContainingIgnoreCase(
                        SongStatus.APPROVED, title, pageable)
                .map(this::mapToResponse);
    }

    // Search songs by artist with pagination
    @Transactional(readOnly = true)
    public Page<SongResponse> searchSongsByArtistPage(
            String artistName, Pageable pageable) {

        return songRepository
                .findByStatusAndArtistNameContainingIgnoreCase(
                        SongStatus.APPROVED, artistName, pageable)
                .map(this::mapToResponse);
    }

    // Filter approved songs by genre
    @Transactional(readOnly = true)
    public Page<SongResponse> getSongsByGenrePage(
            Long genreId, Pageable pageable) {

        return songRepository
                .findByStatusAndGenreId(
                        SongStatus.APPROVED, genreId, pageable)
                .map(this::mapToResponse);
    }

    // Filter approved songs by album
    @Transactional(readOnly = true)
    public Page<SongResponse> getSongsByAlbumPage(
            Long albumId, Pageable pageable) {

        return songRepository
                .findByStatusAndAlbumId(
                        SongStatus.APPROVED, albumId, pageable)
                .map(this::mapToResponse);
    }
}
