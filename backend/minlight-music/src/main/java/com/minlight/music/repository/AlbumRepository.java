
package com.minlight.music.repository;

import com.minlight.music.entity.Album;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AlbumRepository extends JpaRepository<Album, Long> {

    List<Album> findByTitleContainingIgnoreCase(String title);

    boolean existsByTitleIgnoreCase(String title);
}
