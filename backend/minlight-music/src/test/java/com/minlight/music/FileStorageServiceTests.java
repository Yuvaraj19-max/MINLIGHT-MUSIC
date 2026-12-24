
package com.minlight.music;

import com.minlight.music.service.FileStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class FileStorageServiceTests {

    private FileStorageService service;

    @BeforeEach
    void setUp() {
        service = new FileStorageService();
        ReflectionTestUtils.setField(service, "uploadDir", "uploads");
    }

   @Test
    void shouldRejectAbsoluteAudioUrl() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.normalizeAudioUrl(
                        "http://localhost:8080/uploads/audio/5b746606-00bc-4761-9f88-ddb313f5d16f.mp3"
                )
        );
    }

    @Test
    void shouldReturnNullForBlankCoverUrl() {
        assertNull(service.normalizeCoverUrl(" "));
        assertNull(service.normalizeCoverUrl(null));
    }

    @Test
    void shouldRejectInvalidAudioPath() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.normalizeAudioUrl(
                        "/uploads/covers/5b746606-00bc-4761-9f88-ddb313f5d16f.mp3"
                )
        );
    }

    @Test
    void shouldRejectUnsupportedAudioExtension() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.normalizeAudioUrl(
                        "/uploads/audio/5b746606-00bc-4761-9f88-ddb313f5d16f.exe"
                )
        );
    }

    @Test
    void shouldRejectInvalidCoverExtension() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.normalizeCoverUrl(
                        "/uploads/covers/368f74b9-40bb-4404-a93b-610deb4edfb2.gif"
                )
        );
    }

    @Test
    void shouldRejectBlankAudioUrl() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.normalizeAudioUrl(" ")
        );
    }

    @Test
    void shouldRejectUrlWithQueryString() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.normalizeAudioUrl(
                        "http://localhost:8080/uploads/audio/5b746606-00bc-4761-9f88-ddb313f5d16f.mp3?download=true"
                )
        );
    }
}
