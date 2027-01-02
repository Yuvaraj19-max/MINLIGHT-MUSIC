import { useEffect, useState } from "react";
import MusicCard from "../../components/music/MusicCard";
import type { Song } from "../../data/songs";
import {
  searchSongsByTitle,
  searchSongsByArtist,
} from "../../Services/songService";
import "./Search.css";

interface SearchProps {
  searchQuery: string;
  onPlay: (song: Song, playlist: Song[]) => void;
  likedSongs: number[];
  onToggleLike: (songId: number) => void;
  onAddToPlaylist: (song: Song) => void;
}

function Search({
  searchQuery,
  onPlay,
  likedSongs,
  onToggleLike,
  onAddToPlaylist,
}: SearchProps) {
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = searchQuery.trim();

if (!query) {
  const timeoutId = window.setTimeout(() => {
    setFilteredSongs([]);
    setLoading(false);
    setError("");
  }, 0);

  return () => window.clearTimeout(timeoutId);
}

    let isActive = true;

    // A short delay avoids sending a request for every keystroke.
    const timeoutId = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const [titleResults, artistResults] = await Promise.all([
          searchSongsByTitle(query),
          searchSongsByArtist(query),
        ]);

        if (!isActive) return;

        const uniqueSongs = new Map<number, Song>();

        [...titleResults.content, ...artistResults.content].forEach((song) => {
          uniqueSongs.set(song.id, {
            id: song.id,
            title: song.title,
            artist: song.artistName,
            image: song.coverImage ?? "",
            audioUrl: song.audioUrl,
            lyrics: song.lyrics ?? "",
            youtubeVideoId: song.youtubeVideoId ?? null,
          });
        });

        setFilteredSongs(Array.from(uniqueSongs.values()));
      } catch (err) {
        if (!isActive) return;

        setFilteredSongs([]);
        setError(
          err instanceof Error ? err.message : "Unable to search songs. Please try again."
        );
      } finally {
        if (isActive) setLoading(false);
      }
    }, 300);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  const query = searchQuery.trim();

  return (
    <main className="search-page">
      <header className="search-page-header">
        <p className="search-eyebrow">YOUR SOUND, YOUR DISCOVERY</p>
        <h1>Explore music</h1>
        <p>Find songs and artists from your Minlight Music library.</p>
      </header>

      {!query ? (
        <section className="search-empty-state" aria-live="polite">
          <span className="search-empty-icon" aria-hidden="true">⌕</span>
          <h2>What do you want to listen to?</h2>
          <p>Start typing in the search bar to discover songs and artists.</p>
        </section>
      ) : (
        <section className="search-results" aria-live="polite">
          <div className="search-results-heading">
            <div>
              <p className="search-eyebrow">SEARCH RESULTS</p>
              <h2>Minlight songs</h2>
            </div>
            {!loading && !error && filteredSongs.length > 0 && (
              <span className="search-result-count">
                {filteredSongs.length} {filteredSongs.length === 1 ? "song" : "songs"}
              </span>
            )}
          </div>

          {loading ? (
            <div className="search-status" role="status">
              <span className="search-loading-spinner" aria-hidden="true" />
              <p>Finding music...</p>
            </div>
          ) : error ? (
            <div className="search-status search-error" role="alert">
              <p>{error}</p>
            </div>
          ) : filteredSongs.length > 0 ? (
            <div className="music-grid">
              {filteredSongs.map((song) => (
                <MusicCard
                  key={song.id}
                  title={song.title}
                  artist={song.artist}
                  image={song.image}
                  onPlay={() => onPlay(song, filteredSongs)}
                  isLiked={likedSongs.includes(song.id)}
                  onToggleLike={() => onToggleLike(song.id)}
                  onAddToPlaylist={() => onAddToPlaylist(song)}
                />
              ))}
            </div>
          ) : (
            <div className="search-status search-no-results">
              <span aria-hidden="true">♫</span>
              <h3>No songs found</h3>
              <p>Try another song title or artist name.</p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Search;
