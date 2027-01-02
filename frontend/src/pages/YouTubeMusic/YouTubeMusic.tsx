import { useRef, useState } from "react";
import MusicCard from "../../components/music/MusicCard";
import { searchYouTubeSongs } from "../../Services/songService";
import type {
  YouTubeSong,
  YouTubeSearchResponse,
} from "../../Services/songService";
import "./YouTubeMusic.css";

interface Props {
  onPlayYouTube: (song: YouTubeSong) => void;
}

export default function YouTubeMusic({ onPlayYouTube }: Props) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("All");
  const [songs, setSongs] = useState<YouTubeSong[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [nextPageToken, setNextPageToken] = useState("");
  const [searched, setSearched] = useState(false);
  const requestId = useRef(0);

  const search = async (pageToken?: string) => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery || loading || loadingMore) return;

    const currentRequest = ++requestId.current;
    const isNextPage = Boolean(pageToken);

    try {
      if (isNextPage) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setSongs([]);
        setNextPageToken("");
        setSearched(false);
      }

      setError("");

      const result: YouTubeSearchResponse = await searchYouTubeSongs(
        trimmedQuery,
        language,
        20,
        pageToken
      );

      // Ignore an older response if a newer search has started.
      if (currentRequest !== requestId.current) return;

      const receivedSongs = result.songs ?? [];

      setSongs((previous) => {
        if (!isNextPage) return receivedSongs;

        const existingIds = new Set(previous.map((song) => song.externalId));
        return [
          ...previous,
          ...receivedSongs.filter((song) => !existingIds.has(song.externalId)),
        ];
      });

      setNextPageToken(result.nextPageToken ?? "");
      setSearched(true);
    } catch (err) {
      if (currentRequest !== requestId.current) return;

      setError(
        err instanceof Error
          ? err.message
          : "Unable to search YouTube right now. Please try again."
      );

      if (!isNextPage) {
        setSongs([]);
        setSearched(true);
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setError("");
  };

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    setError("");
  };

  return (
    <section className="youtube-music-page">
      <header className="youtube-music-hero">
        <span className="youtube-music-eyebrow">MINLIGHT · VIDEO MUSIC</span>
        <h1>YouTube Music</h1>
        <p>
          Find music videos and play them in Minlight. Your regular Explore
          results stay separate from YouTube.
        </p>

        <form
          className="youtube-music-search"
          onSubmit={(event) => {
            event.preventDefault();
            void search();
          }}
        >
          <label className="youtube-search-input-wrap">
            <span className="youtube-search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              placeholder="Search songs, artists or music videos"
              aria-label="Search YouTube Music"
              autoComplete="off"
            />
          </label>

          <label className="youtube-language-wrap">
            <span className="youtube-visually-hidden">Language</span>
            <select
              value={language}
              onChange={(event) => handleLanguageChange(event.target.value)}
              aria-label="Filter by language"
            >
              <option value="All">All languages</option>
              <option value="Telugu">Telugu</option>
              <option value="Hindi">Hindi</option>
              <option value="Tamil">Tamil</option>
            </select>
          </label>

          <button
            type="submit"
            disabled={loading || loadingMore || !query.trim()}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </header>

      {error && (
        <div className="youtube-music-error" role="alert">
          <span>{error}</span>
          {!loading && (
            <button type="button" onClick={() => void search()}>
              Try again
            </button>
          )}
        </div>
      )}

      {searched ? (
        <section className="youtube-music-results" aria-live="polite">
          <div className="youtube-music-results-heading">
            <div>
              <span className="youtube-music-eyebrow">YOUR DISCOVERY</span>
              <h2>Search results</h2>
            </div>
            <span className="youtube-results-count">
              {songs.length} {songs.length === 1 ? "video" : "videos"}
            </span>
          </div>

          {loading && songs.length === 0 ? (
            <p className="youtube-music-status">Searching for music videos…</p>
          ) : songs.length > 0 ? (
            <div className="youtube-music-grid">
              {songs.map((song) => (
                <MusicCard
                  key={song.externalId}
                  title={song.title}
                  artist={song.artistName}
                  image={song.coverImage}
                  onPlay={() => onPlayYouTube(song)}
                  isLiked={false}
                  onToggleLike={() => undefined}
                  onAddToPlaylist={() => undefined}
                />
              ))}
            </div>
          ) : (
            !loading && (
              <div className="youtube-music-no-results">
                <span aria-hidden="true">⌕</span>
                <h3>No videos found</h3>
                <p>Try a different song title, artist or language.</p>
              </div>
            )
          )}

          {nextPageToken && (
            <div className="youtube-load-more-wrap">
              <button
                className="youtube-load-more"
                type="button"
                disabled={loading || loadingMore}
                onClick={() => void search(nextPageToken)}
              >
                {loadingMore ? "Loading videos..." : "Load more videos"}
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="youtube-music-empty">
          <span className="youtube-empty-play" aria-hidden="true">
            ▶
          </span>
          <span className="youtube-music-eyebrow">A DIFFERENT WAY TO DISCOVER</span>
          <h2>Your video music space</h2>
          <p>
            Search for songs, artists and music videos here. YouTube results
            will not be mixed into your Minlight library search.
          </p>
        </div>
      )}
    </section>
  );
}
