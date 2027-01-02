package com.minlight.music.repository;

import com.minlight.music.entity.RecentlyPlayed;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RecentlyPlayedRepository extends JpaRepository<RecentlyPlayed, Long> {

    @EntityGraph(attributePaths = {"song", "song.genre", "song.album"})
    List<RecentlyPlayed> findByUserIdOrderByLastPlayedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"song", "song.genre", "song.album"})
    List<RecentlyPlayed> findByUserIdAndLastPlayedAtAfterOrderByLastPlayedAtDesc(
            Long userId, LocalDateTime since);

    Page<RecentlyPlayed> findByUserIdOrderByLastPlayedAtDesc(
            Long userId, Pageable pageable);

    Optional<RecentlyPlayed> findByUserIdAndSongId(Long userId, Long songId);

    void deleteByUserId(Long userId);

    void deleteBySong_Id(Long songId);
}
