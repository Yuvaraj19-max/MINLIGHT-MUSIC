
package com.minlight.music.controller;

import com.minlight.music.service.AudiusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/audius")
public class AudiusController {

    private final AudiusService audiusService;

    public AudiusController(AudiusService audiusService) {
        this.audiusService = audiusService;
    }

    // Get one track
    @GetMapping("/tracks/{trackId}")
    public ResponseEntity<Map<String, Object>> getTrack(
            @PathVariable String trackId) {

        return ResponseEntity.ok(
                audiusService.getTrack(trackId));
    }

    // Get trending tracks
    @GetMapping("/trending")
    public ResponseEntity<Map<String, Object>> getTrendingTracks(
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset) {

        return ResponseEntity.ok(
                audiusService.getTrendingTracks(limit, offset));
    }

    // Search tracks
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchTracks(
            @RequestParam String query,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset) {

        return ResponseEntity.ok(
                audiusService.searchTracks(
                        query, limit, offset));
    }
}
