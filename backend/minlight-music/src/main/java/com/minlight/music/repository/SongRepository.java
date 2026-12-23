
package com.minlight.music.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.minlight.music.entity.Song;
import com.minlight.music.enums.SongStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SongRepository extends JpaRepository<Song, Long>, JpaSpecificationExecutor<Song> {

        @Query(value = "SELECT * FROM songs WHERE status = 'APPROVED'", nativeQuery = true)
        List<Song> findApprovedSongsNative();

    List<Song> findByTitleContainingIgnoreCase(String title);

    List<Song> findByArtistNameContainingIgnoreCase(String artistName);

    List<Song> findByGenreId(Long genreId);

    List<Song> findByAlbumId(Long albumId);

    List<Song> findByStatus(SongStatus status);
    
    List<Song> findBySubmittedById(Long userId);

    List<Song> findByStatusAndTitleContainingIgnoreCase(
            SongStatus status, String title);

    List<Song> findByStatusAndArtistNameContainingIgnoreCase(
            SongStatus status, String artistName);

            // Paginated approved and pending songs
Page<Song> findByStatus(SongStatus status, Pageable pageable);

// Paginated search by title
Page<Song> findByStatusAndTitleContainingIgnoreCase(
        SongStatus status,
        String title,
        Pageable pageable
);

// Paginated search by artist
Page<Song> findByStatusAndArtistNameContainingIgnoreCase(
        SongStatus status,
        String artistName,
        Pageable pageable
);

// Paginated songs by genre
Page<Song> findByStatusAndGenreId(
        SongStatus status,
        Long genreId,
        Pageable pageable
);

// Paginated songs by album
Page<Song> findByStatusAndAlbumId(
        SongStatus status,
        Long albumId,
        Pageable pageable
);


}
