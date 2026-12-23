package com.minlight.music.controller;

import com.minlight.music.dto.RecentlyPlayedResponse;
import com.minlight.music.service.RecentlyPlayedService;
import org.springframework.http.ResponseEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Validated
@RestController
@RequestMapping("/api/recently-played")
public class RecentlyPlayedController {
    private final RecentlyPlayedService service;

    public RecentlyPlayedController(RecentlyPlayedService service) {
        this.service = service;
    }

    @PostMapping("/{songId}")
    public ResponseEntity<RecentlyPlayedResponse> record(@PathVariable Long songId) {
        return ResponseEntity.ok(service.recordPlayback(songId));
    }


    @GetMapping("/page")
    public ResponseEntity<Page<RecentlyPlayedResponse>> getPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "lastPlayedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        if (!java.util.List.of("lastPlayedAt", "playCount").contains(sortBy)) throw new IllegalArgumentException("Unsupported sortBy field");
        if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) throw new IllegalArgumentException("direction must be 'asc' or 'desc'");
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(service.getHistoryPage(pageable));
    }

    @GetMapping
    public ResponseEntity<List<RecentlyPlayedResponse>> getAll() {
        return ResponseEntity.ok(service.getHistory());
    }

    @DeleteMapping
    public ResponseEntity<Void> clear() {
        service.clearHistory();
        return ResponseEntity.noContent().build();
    }
}
