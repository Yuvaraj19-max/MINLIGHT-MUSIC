package com.minlight.music.controller;

import com.minlight.music.dto.FavoriteResponse;
import com.minlight.music.service.FavoriteService;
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
@RequestMapping("/api/favorites")
public class FavoriteController {
    private final FavoriteService service;

    public FavoriteController(FavoriteService service) {
        this.service = service;
    }

    @PostMapping("/{songId}")
    public ResponseEntity<FavoriteResponse> add(@PathVariable Long songId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addFavorite(songId));
    }


    @GetMapping("/page")
    public ResponseEntity<Page<FavoriteResponse>> getPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        if (!java.util.List.of("createdAt").contains(sortBy)) throw new IllegalArgumentException("Unsupported sortBy field");
        if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) throw new IllegalArgumentException("direction must be 'asc' or 'desc'");
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(service.getFavoritesPage(pageable));
    }

    @GetMapping
    public ResponseEntity<List<FavoriteResponse>> getAll() {
        return ResponseEntity.ok(service.getFavorites());
    }

    @DeleteMapping("/{songId}")
    public ResponseEntity<Void> remove(@PathVariable Long songId) {
        service.removeFavorite(songId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{songId}/check")
    public ResponseEntity<Boolean> check(@PathVariable Long songId) {
        return ResponseEntity.ok(service.isFavorite(songId));
    }
}
