package com.minlight.music.repository;

import com.minlight.music.entity.RecentlyPlayed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface RecentlyPlayedRepository
        extends JpaRepository<RecentlyPlayed, Long> {

    List<RecentlyPlayed> findByUserIdOrderByLastPlayedAtDesc(Long userId);

    Page<RecentlyPlayed> findByUserIdOrderByLastPlayedAtDesc(
            Long userId, Pageable pageable);

    Optional<RecentlyPlayed> findByUserIdAndSongId(
            Long userId, Long songId);

    void deleteByUserId(Long userId);

    void deleteBySong_Id(Long songId);
}
