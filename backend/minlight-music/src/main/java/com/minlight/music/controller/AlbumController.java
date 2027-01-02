
package com.minlight.music.controller;

import com.minlight.music.entity.Album;
import com.minlight.music.service.AlbumService;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import org.springframework.validation.annotation.Validated;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/albums")
public class AlbumController {

    private final AlbumService albumService;

    public AlbumController(AlbumService albumService) {
        this.albumService = albumService;
    }

    @PostMapping
    public ResponseEntity<Album> createAlbum(@RequestBody Album album) {

        Album savedAlbum = albumService.createAlbum(album);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedAlbum);
    }

    @GetMapping
    public ResponseEntity<List<Album>> getAllAlbums() {
        return ResponseEntity.ok(albumService.getAllAlbums());
    }


    @GetMapping("/page")
    public ResponseEntity<Page<Album>> getAlbumPage(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        if (!java.util.List.of("id", "title").contains(sortBy)) throw new IllegalArgumentException("Unsupported sortBy field");
        if (!direction.equalsIgnoreCase("asc") && !direction.equalsIgnoreCase("desc")) throw new IllegalArgumentException("direction must be 'asc' or 'desc'");
        Pageable pageable = PageRequest.of(page, size, direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending());
        return ResponseEntity.ok(albumService.getAlbumsPage(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Album> getAlbumById(@PathVariable Long id) {
        return ResponseEntity.ok(albumService.getAlbumById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Album>> searchAlbums(
            @RequestParam String title) {

        return ResponseEntity.ok(albumService.searchAlbums(title));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlbum(@PathVariable Long id) {

        albumService.deleteAlbum(id);

        return ResponseEntity.noContent().build();
    }
}
