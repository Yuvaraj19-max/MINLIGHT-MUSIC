package com.minlight.music.repository;

import com.minlight.music.entity.Playlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface PlaylistRepository extends JpaRepository<Playlist, Long> {
    List<Playlist> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<Playlist> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Optional<Playlist> findByIdAndUserId(Long id, Long userId);
}
