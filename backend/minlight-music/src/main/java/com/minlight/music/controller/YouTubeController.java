
package com.minlight.music.controller;

import com.minlight.music.service.YouTubeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/youtube")
public class YouTubeController {

    private final YouTubeService youTubeService;

    public YouTubeController(YouTubeService youTubeService) {
        this.youTubeService = youTubeService;
    }

    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchSongs(
            @RequestParam String query,
            @RequestParam(defaultValue = "All") String language,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(required = false) String pageToken) {

        return ResponseEntity.ok(
                youTubeService.searchSongs(
                        query,
                        language,
                        limit,
                        pageToken
                )
        );
    }
}
