
package com.minlight.music.service;

import com.minlight.music.entity.Genre;
import com.minlight.music.repository.GenreRepository;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class GenreService {

    private final GenreRepository genreRepository;

    public GenreService(GenreRepository genreRepository) {
        this.genreRepository = genreRepository;
    }

    @Transactional
    public Genre createGenre(Genre genre) {

        if (genreRepository.existsByNameIgnoreCase(genre.getName().trim())) {
            throw new IllegalArgumentException("Genre already exists");
        }

        genre.setName(genre.getName().trim());

        return genreRepository.save(genre);
    }

    @Transactional(readOnly = true)
    public List<Genre> getAllGenres() {
        return genreRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Page<Genre> getGenresPage(Pageable pageable) { return genreRepository.findAll(pageable); }

    @Transactional(readOnly = true)
    public Genre getGenreById(Long id) {
        return genreRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Genre not found"));
    }

    @Transactional
    public void deleteGenre(Long id) {

        Genre genre = getGenreById(id);

        genreRepository.delete(genre);
    }
}
