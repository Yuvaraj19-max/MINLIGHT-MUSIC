
package com.minlight.music.service;

import com.minlight.music.entity.Album;
import com.minlight.music.repository.AlbumRepository;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AlbumService {

    private final AlbumRepository albumRepository;

    public AlbumService(AlbumRepository albumRepository) {
        this.albumRepository = albumRepository;
    }

    @Transactional
    public Album createAlbum(Album album) {

        if (albumRepository.existsByTitleIgnoreCase(
                album.getTitle().trim())) {
            throw new IllegalArgumentException("Album already exists");
        }

        album.setTitle(album.getTitle().trim());

        return albumRepository.save(album);
    }

    @Transactional(readOnly = true)
    public List<Album> getAllAlbums() {
        return albumRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Page<Album> getAlbumsPage(Pageable pageable) { return albumRepository.findAll(pageable); }

    @Transactional(readOnly = true)
    public Album getAlbumById(Long id) {
        return albumRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Album not found"));
    }

    @Transactional(readOnly = true)
    public List<Album> searchAlbums(String title) {
        return albumRepository.findByTitleContainingIgnoreCase(title);
    }

    @Transactional
    public void deleteAlbum(Long id) {
        Album album = getAlbumById(id);
        albumRepository.delete(album);
    }
}
