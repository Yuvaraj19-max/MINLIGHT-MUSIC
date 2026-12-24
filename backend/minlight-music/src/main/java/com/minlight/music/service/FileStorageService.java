
package com.minlight.music.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${app.file-storage.upload-dir:uploads}")
    private String uploadDir;

    private static final Set<String> AUDIO_EXTENSIONS =
            Set.of("mp3", "wav", "m4a", "aac");

    private static final Set<String> IMAGE_EXTENSIONS =
            Set.of("jpg", "jpeg", "png", "webp");

    // Normalize audio URL and store only relative path.
    public String normalizeAudioUrl(String audioUrl) {
        return normalizeUploadUrl(audioUrl, "audio", AUDIO_EXTENSIONS);
    }

    // Normalize cover URL and store only relative path.
    public String normalizeCoverUrl(String coverUrl) {
        if (coverUrl == null || coverUrl.isBlank()) {
            return null;
        }

        return normalizeUploadUrl(coverUrl, "covers", IMAGE_EXTENSIONS);
    }

    // Validate uploaded file URL.
   private String normalizeUploadUrl(
        String value,
        String folder,
        Set<String> allowedExtensions) {

    if (value == null || value.isBlank()) {
        throw new IllegalArgumentException("Invalid upload URL");
    }

    String prefix = "/uploads/" + folder + "/";

    // Accept only local relative upload paths.
    // Reject external URLs, query strings and fragments.
    if (!value.startsWith(prefix)
            || value.contains("://")
            || value.contains("?")
            || value.contains("#")
            || value.contains("\\")
            || value.contains("..")) {
        throw new IllegalArgumentException("Invalid upload URL");
    }

    String filename = value.substring(prefix.length());

    if (!filename.matches(
            "[a-fA-F0-9-]{36}\\.[a-zA-Z0-9]+")) {
        throw new IllegalArgumentException("Invalid upload filename");
    }

    String extension = filename.substring(
            filename.lastIndexOf('.') + 1
    ).toLowerCase(Locale.ROOT);

    if (!allowedExtensions.contains(extension)) {
        throw new IllegalArgumentException("Unsupported file extension");
    }

    return prefix + filename;
}

    // Resolve audio file from local storage.
    public Path getAudioPath(String audioUrl) {

        String relativePath = normalizeAudioUrl(audioUrl);

        String filename = relativePath.substring(
                "/uploads/audio/".length()
        );

        Path audioDirectory = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize()
                .resolve("audio")
                .normalize();

        Path audioPath = audioDirectory
                .resolve(filename)
                .normalize();

        if (!audioPath.startsWith(audioDirectory)
                || !Files.isRegularFile(audioPath)) {
            throw new IllegalArgumentException("Audio file not found");
        }

        return audioPath;
    }

    // Delete audio file.
    public void deleteAudio(String audioUrl) throws IOException {

        Path audioPath = getAudioPath(audioUrl);

        Files.deleteIfExists(audioPath);
    }

    // Store uploaded audio.
    public String storeAudio(MultipartFile file) throws IOException {
        return storeFile(file, "audio", AUDIO_EXTENSIONS);
    }

    // Store uploaded cover image.
    public String storeCover(MultipartFile file) throws IOException {
        return storeFile(file, "covers", IMAGE_EXTENSIONS);
    }

    // Common file storage method.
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
                .toLowerCase(Locale.ROOT);

        if (!allowedExtensions.contains(extension)) {
            throw new IllegalArgumentException(
                    "Unsupported file extension: " + extension
            );
        }

        String contentType = file.getContentType();

        if (contentType == null) {
            throw new IllegalArgumentException(
                    "Missing file content type."
            );
        }

        if (folder.equals("audio")
                && !contentType.startsWith("audio/")) {
            throw new IllegalArgumentException(
                    "Invalid audio file content."
            );
        }

        if (folder.equals("covers")
                && !Set.of(
                        "image/jpeg",
                        "image/png",
                        "image/webp"
                ).contains(contentType)) {
            throw new IllegalArgumentException(
                    "Invalid cover image content."
            );
        }

        Path root = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        Path directory = root.resolve(folder).normalize();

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
