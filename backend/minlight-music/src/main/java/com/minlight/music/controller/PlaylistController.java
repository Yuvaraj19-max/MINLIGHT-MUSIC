package com.minlight.music.controller;

import com.minlight.music.dto.PlaylistRequest;
import com.minlight.music.dto.PlaylistResponse;
import com.minlight.music.service.PlaylistService;
import jakarta.validation.Valid;
import org.springframework.http.*;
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
@RequestMapping("/api/playlists")
public class PlaylistController {
    private final PlaylistService service;

    public PlaylistController(PlaylistService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<PlaylistResponse> create(@Valid @RequestBody PlaylistRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }


    @GetMapping("/page")
    public ResponseEntity<Page<PlaylistResponse>> getPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        if (!java.util.List.of("createdAt", "name").contains(sortBy)) throw new IllegalArgumentException("Unsupported sortBy field");
        if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) throw new IllegalArgumentException("direction must be 'asc' or 'desc'");
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(service.getMinePage(pageable));
    }

    @GetMapping
    public ResponseEntity<List<PlaylistResponse>> getMine() {
        return ResponseEntity.ok(service.getMine());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlaylistResponse> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(service.getOne(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlaylistResponse> update(@PathVariable Long id, @Valid @RequestBody PlaylistRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/songs/{songId}")
    public ResponseEntity<PlaylistResponse> addSong(@PathVariable Long id, @PathVariable Long songId) {
        return ResponseEntity.ok(service.addSong(id, songId));
    }

    @DeleteMapping("/{id}/songs/{songId}")
    public ResponseEntity<PlaylistResponse> removeSong(@PathVariable Long id, @PathVariable Long songId) {
        return ResponseEntity.ok(service.removeSong(id, songId));
    }
}
