
package com.minlight.music.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${app.file-storage.upload-dir:uploads}")
    private String uploadDir;

    
public Path getAudioPath(String audioUrl) {

    if (audioUrl == null || audioUrl.isBlank()) {
        throw new IllegalArgumentException("Invalid audio URL");
    }

    String path = audioUrl;

    // Support both localhost and production HTTPS URLs.
    if (audioUrl.startsWith("http://") || audioUrl.startsWith("https://")) {
        java.net.URI uri = java.net.URI.create(audioUrl);

        if (uri.getHost() == null) {
            throw new IllegalArgumentException("Invalid audio URL");
        }

        path = uri.getPath();
    }

    if (path == null || !path.startsWith("/uploads/audio/")) {
        throw new IllegalArgumentException("Invalid audio URL");
    }

    String filename = path.substring("/uploads/audio/".length());

    if (filename.isBlank()
            || filename.contains("/")
            || filename.contains("\\")
            || filename.equals(".")
            || filename.equals("..")) {
        throw new IllegalArgumentException("Invalid audio filename");
    }

    Path audioDirectory = Paths.get(uploadDir)
            .toAbsolutePath()
            .normalize()
            .resolve("audio")
            .normalize();

    Path audioPath = audioDirectory.resolve(filename).normalize();

    if (!audioPath.startsWith(audioDirectory)
            || !Files.isRegularFile(audioPath)) {
        throw new IllegalArgumentException("Audio file not found");
    }

    return audioPath;
}

public void deleteAudio(String audioUrl) throws IOException {

    Path audioPath = getAudioPath(audioUrl);

    Files.deleteIfExists(audioPath);
}


    private static final Set<String> AUDIO_EXTENSIONS = Set.of("mp3", "wav", "m4a", "aac");

    private static final Set<String> IMAGE_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");

    public String storeAudio(MultipartFile file) throws IOException {
        return storeFile(file, "audio", AUDIO_EXTENSIONS);
    }

    public String storeCover(MultipartFile file) throws IOException {
        return storeFile(file, "covers", IMAGE_EXTENSIONS);
    }

    private String storeFile(
            MultipartFile file,
            String folder,
            Set<String> allowedExtensions) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty.");
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || !originalFilename.contains(".")) {
            throw new IllegalArgumentException("Invalid file name.");
        }

        String extension = originalFilename
                .substring(originalFilename.lastIndexOf('.') + 1)
                .toLowerCase();

        if (!allowedExtensions.contains(extension)) {
            throw new IllegalArgumentException(
                    "Unsupported file extension: " + extension);
        }
        String contentType = file.getContentType();

        if (contentType == null) {
            throw new IllegalArgumentException("Missing file content type.");
        }

        if (folder.equals("audio") && !contentType.startsWith("audio/")) {
            throw new IllegalArgumentException("Invalid audio file content.");
        }

        if (folder.equals("covers")
                && !Set.of(
                        "image/jpeg",
                        "image/png",
                        "image/webp").contains(contentType)) {
            throw new IllegalArgumentException("Invalid cover image content.");
        }

        Path directory = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize()
                .resolve(folder)
                .normalize();

        Path root = Paths.get(uploadDir).toAbsolutePath().normalize();

        if (!directory.startsWith(root)) {
            throw new IllegalArgumentException("Invalid storage path.");
        }

        Files.createDirectories(directory);

        String storedFilename = UUID.randomUUID() + "." + extension;
        Path destination = directory.resolve(storedFilename);

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, destination);
        }

        return "/uploads/" + folder + "/" + storedFilename;
    }
}
