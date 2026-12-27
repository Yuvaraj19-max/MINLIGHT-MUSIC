
package com.minlight.music.controller;

import com.minlight.music.service.FileStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/uploads")
public class FileUploadController {

    private final FileStorageService fileStorageService;

    public FileUploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/audio")
    public ResponseEntity<Map<String, String>> uploadAudio(
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String fileUrl = fileStorageService.storeAudio(file);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of("fileUrl", fileUrl)
        );
    }

    // Album artwork is deliberately separated from ordinary song-cover uploads.
    // SecurityConfig restricts this endpoint to ROLE_ADMIN.
    @PostMapping("/album-cover")
    public ResponseEntity<Map<String, String>> uploadAlbumCover(
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        String fileUrl = fileStorageService.storeCover(file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("fileUrl", fileUrl));
    }

    @PostMapping("/cover")
    public ResponseEntity<Map<String, String>> uploadCover(
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String fileUrl = fileStorageService.storeCover(file);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of("fileUrl", fileUrl)
        );
    }
}
