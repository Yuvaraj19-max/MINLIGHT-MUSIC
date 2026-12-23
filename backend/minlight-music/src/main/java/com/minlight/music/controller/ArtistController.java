package com.minlight.music.controller;

import com.minlight.music.dto.SongRequest;
import com.minlight.music.dto.SongResponse;
import com.minlight.music.service.SongService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/artist/submissions")
public class ArtistController {

    private final SongService songService;

    public ArtistController(SongService songService) {
        this.songService = songService;
    }

    // Submit a new song
    @PostMapping
    public ResponseEntity<SongResponse> submitSong(
            @Valid @RequestBody SongRequest request) {

        SongResponse response = songService.submitSong(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get submissions belonging to the logged-in artist
    @GetMapping
    public ResponseEntity<List<SongResponse>> getMySubmissions() {

        return ResponseEntity.ok(
                songService.getMySubmissions()
        );
    }
}