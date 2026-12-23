
package com.minlight.music.controller;

import com.minlight.music.dto.SongRequest;
import com.minlight.music.dto.SongResponse;
import com.minlight.music.enums.SongStatus;
import com.minlight.music.service.SongService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;



import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import java.util.List;
import java.util.Map;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import org.springframework.validation.annotation.Validated;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Validated
@RestController
@RequestMapping("/api/songs")
public class SongController {

    private final SongService songService;

    public SongController(SongService songService) {
        this.songService = songService;
    }

    // Create a song
    @PostMapping
    public ResponseEntity<SongResponse> createSong(
            @Valid @RequestBody SongRequest request) {

        SongResponse response = songService.createSong(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Update lyrics for a song. The uploader or an admin may edit them.
    @PutMapping("/{id}/lyrics")
    public ResponseEntity<SongResponse> updateLyrics(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(
                songService.updateLyrics(id, body.getOrDefault("lyrics", "")));
    }

    // Attach or replace the YouTube video for a song.
    @PutMapping("/{id}/youtube")
    public ResponseEntity<SongResponse> updateYouTubeAttachment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(
                songService.updateYouTubeVideo(id, body.get("youtubeVideoId")));
    }

    // Get all approved songs
    @GetMapping
    public ResponseEntity<List<SongResponse>> getAllApprovedSongs() {
        return ResponseEntity.ok(songService.getAllApprovedSongs());
    }


    // Get songs submitted by the logged-in user
    @GetMapping("/my-submissions")
    public ResponseEntity<List<SongResponse>> getMySubmissions() {
        return ResponseEntity.ok(songService.getMySubmissions());
    }


    // Get song by ID
    @GetMapping("/{id}")
    public ResponseEntity<SongResponse> getSongById(
            @PathVariable Long id) {

        return ResponseEntity.ok(songService.getSongById(id));
    }

    // Get pending songs
    @GetMapping("/pending")
    public ResponseEntity<List<SongResponse>> getPendingSongs() {
        return ResponseEntity.ok(songService.getPendingSongs());
    }

    // Approve or reject a song
                   // Approve a pending song
@PutMapping("/{id}/approve")
public ResponseEntity<SongResponse> approveSong(
        @PathVariable Long id) {

    return ResponseEntity.ok(
            songService.updateSongStatus(id, SongStatus.APPROVED));
}

// Reject a pending song
@PutMapping("/{id}/reject")
public ResponseEntity<SongResponse> rejectSong(
        @PathVariable Long id) {

    return ResponseEntity.ok(
            songService.updateSongStatus(id, SongStatus.REJECTED));
}
    // Search songs by title
    @GetMapping("/search")
    public ResponseEntity<List<SongResponse>> searchSongs(
            @RequestParam String title) {

        return ResponseEntity.ok(
                songService.searchSongsByTitle(title));
    }

    // Search songs by artist
    @GetMapping("/search/artist")
    public ResponseEntity<List<SongResponse>> searchSongsByArtist(
            @RequestParam String artistName) {

        return ResponseEntity.ok(
                songService.searchSongsByArtist(artistName));
    }

    
// Combined song filters. Any combination of title, artistName, genreId and albumId is supported.
@GetMapping("/filter")
public ResponseEntity<Page<SongResponse>> filterSongs(
        @RequestParam(required = false) String title,
        @RequestParam(required = false) String artistName,
        @RequestParam(required = false) @Min(1) Long genreId,
        @RequestParam(required = false) @Min(1) Long albumId,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String direction) {
    if (!List.of("createdAt", "updatedAt", "title", "artistName", "durationSeconds").contains(sortBy)) throw new IllegalArgumentException("Unsupported sortBy field");
    if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) throw new IllegalArgumentException("direction must be 'asc' or 'desc'");
    Pageable pageable = PageRequest.of(page, size, direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending());
    return ResponseEntity.ok(songService.filterApprovedSongs(title, artistName, genreId, albumId, pageable));
}

// Delete a song
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSong(
            @PathVariable Long id) {

        songService.deleteSong(id);

        return ResponseEntity.noContent().build();
    }


// Get approved songs with pagination
@GetMapping("/page")
public ResponseEntity<Page<SongResponse>> getApprovedSongsPage(
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String direction) {

    if (!List.of("createdAt", "updatedAt", "title", "artistName", "durationSeconds").contains(sortBy)) {
        throw new IllegalArgumentException("Unsupported sortBy field");
    }
    if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) {
        throw new IllegalArgumentException("direction must be 'asc' or 'desc'");
    }
    Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();

    Pageable pageable = PageRequest.of(page, size, sort);

    return ResponseEntity.ok(
            songService.getApprovedSongsPage(pageable));
}

// Get pending songs with pagination (ADMIN)
@GetMapping("/pending/page")
public ResponseEntity<Page<SongResponse>> getPendingSongsPage(
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {

    Pageable pageable = PageRequest.of(
            page, size, Sort.by("createdAt").descending());

    return ResponseEntity.ok(
            songService.getPendingSongsPage(pageable));
}

// Search songs by title with pagination
@GetMapping("/search/page")
public ResponseEntity<Page<SongResponse>> searchSongsPage(
        @RequestParam String title,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {

    Pageable pageable = PageRequest.of(page, size);

    return ResponseEntity.ok(
            songService.searchSongsByTitlePage(title, pageable));
}

// Search songs by artist with pagination
@GetMapping("/search/artist/page")
public ResponseEntity<Page<SongResponse>> searchSongsByArtistPage(
        @RequestParam String artistName,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {

    Pageable pageable = PageRequest.of(page, size);

    return ResponseEntity.ok(
            songService.searchSongsByArtistPage(artistName, pageable));
}

// Filter songs by genre
@GetMapping("/genre/{genreId}/page")
public ResponseEntity<Page<SongResponse>> getSongsByGenrePage(
        @PathVariable Long genreId,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {

    Pageable pageable = PageRequest.of(page, size);

    return ResponseEntity.ok(
            songService.getSongsByGenrePage(genreId, pageable));
}

// Filter songs by album
@GetMapping("/album/{albumId}/page")
public ResponseEntity<Page<SongResponse>> getSongsByAlbumPage(
        @PathVariable Long albumId,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {

    Pageable pageable = PageRequest.of(page, size);

    return ResponseEntity.ok(
            songService.getSongsByAlbumPage(albumId, pageable));
}

@GetMapping("/{id}/audio")
public ResponseEntity<Resource> streamAudio(
        @PathVariable Long id) throws IOException {

    Path audioPath = songService.getApprovedAudioPath(id);

    Resource resource = new UrlResource(audioPath.toUri());

    String contentType = Files.probeContentType(audioPath);

    if (contentType == null) {
        contentType = "application/octet-stream";
    }

    return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(contentType))
            .header(
                HttpHeaders.CONTENT_DISPOSITION,
                "inline; filename=\"" + audioPath.getFileName() + "\""
            )
            .body(resource);
}
}
