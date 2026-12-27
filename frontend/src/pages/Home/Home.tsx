import { useEffect, useState, type FormEvent } from 'react';
import './Home.css';
import MusicCard from '../../components/music/MusicCard';
import type { Song as BackendSong } from '../../Services/songService';
import { getSongs } from '../../Services/songService';
import { apiRequest } from '../../Services/api';
import type { Song } from '../../data/songs';

interface AudiusTrackDto {
  externalId: string;
  title: string;
  artistName: string;
  coverImage: string;
  audioUrl: string;
  durationSeconds: number;
  source: string;
  permalink: string;
}

interface AudiusTrackListDto {
  tracks: AudiusTrackDto[];
  limit: number;
  offset: number;
  hasMore: boolean;
}

type AudiusPlayerSong = Song & { source: 'AUDIUS' };

interface HomeProps {
  likedSongs: number[];
  onToggleLike: (songId: number) => void;
  onPlay: (song: Song, playlist: Song[]) => void;
  onAddToPlaylist: (song: Song) => void;
  searchQuery: string;
  displayName: string;
  onNavigate: (page: string) => void;
  onPlayAudius: () => void;
}

const PAGE_SIZE = 20;

function audiusNumericId(externalId: string): number {
  let hash = 0;
  for (let index = 0; index < externalId.length; index += 1) {
    hash = (hash * 31 + externalId.charCodeAt(index)) | 0;
  }
  return -(Math.abs(hash) || 1);
}

function mapAudiusTrack(track: AudiusTrackDto): AudiusPlayerSong {
  return {
    id: audiusNumericId(track.externalId),
    title: track.title,
    artist: track.artistName,
    image: track.coverImage,
    audioUrl: track.audioUrl,
    source: 'AUDIUS',
  };
}

function Home({
  likedSongs,
  onToggleLike,
  onPlay,
  onAddToPlaylist,
  searchQuery,
  displayName,
  onNavigate,
  onPlayAudius,
}: HomeProps) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loadingSongs, setLoadingSongs] = useState(true);
  const [songError, setSongError] = useState('');

  const [audiusSongs, setAudiusSongs] = useState<AudiusPlayerSong[]>([]);
  const [audiusLoading, setAudiusLoading] = useState(true);
  const [audiusError, setAudiusError] = useState('');
  const [audiusQuery, setAudiusQuery] = useState('');
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [activeAudiusQuery, setActiveAudiusQuery] = useState('');
  const [audiusOffset, setAudiusOffset] = useState(0);
  const [audiusHasMore, setAudiusHasMore] = useState(false);

  async function loadSongs() {
    try {
      setLoadingSongs(true);
      setSongError('');

      const backendSongs: BackendSong[] = await getSongs();
      const mappedSongs: Song[] = backendSongs.map((song) => ({
        id: song.id,
        title: song.title,
        artist: song.artistName,
        image: song.coverImage,
        audioUrl: song.audioUrl,
      }));

      setSongs(mappedSongs);
    } catch (error) {
      setSongError(
        error instanceof Error ? error.message : 'Unable to load your music.',
      );
    } finally {
      setLoadingSongs(false);
    }
  }

  async function fetchAudiusTracks(
    query: string,
    offset: number,
    append: boolean,
  ) {
    try {
      setAudiusLoading(true);
      setAudiusError('');

      const endpoint = query
        ? `/audius/search?query=${encodeURIComponent(query)}&limit=${PAGE_SIZE}&offset=${offset}`
        : `/audius/trending?limit=${PAGE_SIZE}&offset=${offset}`;

      const response = await apiRequest<AudiusTrackListDto>(endpoint);
      const result = response.data;

      if (!response.success || !result || !Array.isArray(result.tracks)) {
        throw new Error(response.message || 'Unable to load Audius tracks.');
      }

      const mappedTracks = result.tracks.map(mapAudiusTrack);

      setAudiusSongs((previous) => {
        if (!append) return mappedTracks;

        const existingIds = new Set(previous.map((track) => track.id));
        return [
          ...previous,
          ...mappedTracks.filter((track) => !existingIds.has(track.id)),
        ];
      });

      setAudiusOffset(offset + PAGE_SIZE);
      setAudiusHasMore(Boolean(result.hasMore));
    } catch (error) {
      setAudiusError(
        error instanceof Error
          ? error.message
          : 'Unable to load Audius music. Please try again.',
      );
    } finally {
      setAudiusLoading(false);
    }
  }

  useEffect(() => {
    void loadSongs();
    void fetchAudiusTracks('', 0, false);
    // Initial page data is loaded once when Home mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const normalizedSearch = (searchQuery.trim() || mobileSearchQuery.trim()).toLowerCase();
  const filteredSongs = songs.filter((song) => {
    if (!normalizedSearch) return true;
    return (
      song.title.toLowerCase().includes(normalizedSearch) ||
      song.artist.toLowerCase().includes(normalizedSearch)
    );
  });

  function handleAudiusSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = audiusQuery.trim();
    setActiveAudiusQuery(query);
    setAudiusOffset(0);
    setAudiusSongs([]);
    void fetchAudiusTracks(query, 0, false);
  }

  function handleLoadMore() {
    if (!audiusLoading && audiusHasMore) {
      void fetchAudiusTracks(activeAudiusQuery, audiusOffset, true);
    }
  }

  function handleClearAudiusSearch() {
    setAudiusQuery('');
    setMobileSearchQuery('');
    setActiveAudiusQuery('');
    setAudiusOffset(0);
    setAudiusSongs([]);
    void fetchAudiusTracks('', 0, false);
  }

  function handleMobileSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = mobileSearchQuery.trim();
    setAudiusQuery(query);
    setActiveAudiusQuery(query);
    setAudiusOffset(0);
    setAudiusSongs([]);
    void fetchAudiusTracks(query, 0, false);
  }

  function handleQuickGenre(genre: string) {
    setMobileSearchQuery(genre);
    setAudiusQuery(genre);
    setActiveAudiusQuery(genre);
    setAudiusOffset(0);
    setAudiusSongs([]);
    void fetchAudiusTracks(genre, 0, false);
  }

  return (
    <main className="home-page">
      <section className="mobile-discovery" aria-label="Discover music">
        <div className="mobile-genre-row" aria-label="Quick music searches">
          {['Telugu', 'Hindi', 'English', 'Tamil', 'Trending'].map((genre) => (
            <button
              type="button"
              key={genre}
              className={mobileSearchQuery.toLowerCase() === genre.toLowerCase() ? 'is-active' : ''}
              onClick={() => handleQuickGenre(genre === 'Trending' ? '' : genre)}
            >
              {genre}
            </button>
          ))}
        </div>

        <form className="mobile-home-search" onSubmit={handleMobileSearch}>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={mobileSearchQuery}
            onChange={(event) => setMobileSearchQuery(event.target.value)}
            placeholder="Search songs, artists, albums..."
            aria-label="Search songs, artists and albums"
          />
          <button type="submit" aria-label="Search music">→</button>
        </form>
      </section>

      <section className="home-welcome" aria-labelledby="home-welcome-title">
        <p className="welcome-subtitle">YOUR SOUNDTRACK STARTS HERE</p>
        <h1 id="home-welcome-title">
          Welcome back, {displayName.trim() || 'Music Lover'}.
        </h1>
        <p>Your next favourite track is only a play away.</p>
      </section>

      <section className="featured-section" aria-labelledby="featured-title">
        <h2 id="featured-title">Featured Music</h2>
        <div className="featured-card">
          <div className="featured-copy">
            <p>YOUR PERSONAL SOUND UNIVERSE</p>
            <h2>
              Feel the Music
              <br />
              <span>Beyond the ordinary.</span>
            </h2>
            <p>
              Discover fresh sounds, build your mood, and make every moment
              yours.
            </p>
            <div className="featured-actions">
              <button type="button" onClick={() => onNavigate('search')}>
                Explore Music <span aria-hidden="true">↗</span>
              </button>
              <button
                className="featured-audius-button"
                type="button"
                onClick={onPlayAudius}
              >
                <span aria-hidden="true">▶</span> Play Featured Mix
              </button>
            </div>
          </div>

          <div className="hero-vinyl" aria-hidden="true">
            <div className="vinyl-grooves">
              <span>✦</span>
            </div>
            <i className="vinyl-orbit orbit-one" />
            <i className="vinyl-orbit orbit-two" />
          </div>
        </div>
      </section>

      <section className="trending-section" aria-labelledby="trending-title">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">FROM YOUR COLLECTION</p>
            <h2 id="trending-title">Trending Music</h2>
          </div>
          <button
            className="home-view-all"
            type="button"
            onClick={() => onNavigate('search')}
          >
            Explore all <span aria-hidden="true">↗</span>
          </button>
        </div>

        {loadingSongs ? (
          <p className="music-state" role="status">
            Loading your music...
          </p>
        ) : songError ? (
          <div className="music-state no-results" role="alert">
            <p>{songError}</p>
            <button type="button" onClick={() => void loadSongs()}>
              Try again
            </button>
          </div>
        ) : filteredSongs.length > 0 ? (
          <div className="music-grid">
            {filteredSongs.map((song) => (
              <MusicCard
                key={song.id}
                title={song.title}
                artist={song.artist}
                image={song.image}
                onPlay={() => onPlay(song, songs)}
                isLiked={likedSongs.includes(song.id)}
                onToggleLike={() => onToggleLike(song.id)}
                onAddToPlaylist={() => onAddToPlaylist(song)}
              />
            ))}
          </div>
        ) : (
          <p className="music-state no-results">
            {songs.length === 0
              ? 'No uploaded songs are available yet.'
              : 'No songs match your search. Try another title or artist.'}
          </p>
        )}
      </section>

      <section className="audius-library" aria-labelledby="audius-title">
        <div className="audius-library-header">
          <div className="audius-heading-copy">
            <p className="section-eyebrow">DISCOVER NEW SOUNDS</p>
            <h2 id="audius-title">
              <span className="audius-heading-icon" aria-hidden="true">
                ♫
              </span>{' '}
              Audius Music Library
            </h2>
            <p className="audius-description">
              Explore trending tracks and find your next favourite sound.
            </p>
          </div>

          <form className="audius-search-form" onSubmit={handleAudiusSearch}>
            <span className="audius-search-icon" aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              value={audiusQuery}
              onChange={(event) => setAudiusQuery(event.target.value)}
              placeholder="Search tracks or artists..."
              aria-label="Search Audius tracks or artists"
            />
            <button type="submit" disabled={audiusLoading}>
              Search
            </button>
            {activeAudiusQuery && (
              <button
                className="audius-clear-search"
                type="button"
                onClick={handleClearAudiusSearch}
                disabled={audiusLoading}
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {audiusLoading && audiusSongs.length === 0 ? (
          <div className="audius-state" role="status">
            <span className="audius-loader" />
            Loading Audius tracks...
          </div>
        ) : audiusError ? (
          <div className="audius-state audius-error" role="alert">
            <p>{audiusError}</p>
            <button
              type="button"
              onClick={() =>
                void fetchAudiusTracks(activeAudiusQuery, 0, false)
              }
            >
              Try again
            </button>
          </div>
        ) : audiusSongs.length === 0 ? (
          <div className="audius-state">
            No Audius tracks found. Try a different search.
          </div>
        ) : (
          <>
            <div className="audius-grid">
              {audiusSongs.map((song) => (
                <article className="audius-track-card" key={song.id}>
                  <div className="audius-artwork-wrap">
                    <img
                      className="audius-artwork"
                      src={song.image || '/images/default-cover.png'}
                      alt={`${song.title} cover artwork`}
                      loading="lazy"
                    />
                    <button
                      className="audius-play-button"
                      type="button"
                      aria-label={`Play ${song.title} by ${song.artist}`}
                      onClick={() => onPlay(song, audiusSongs)}
                    >
                      ▶
                    </button>
                    <span className="audius-source-tag">AUDIUS</span>
                  </div>
                  <div className="audius-track-info">
                    <h3 title={song.title}>{song.title}</h3>
                    <p title={song.artist}>{song.artist}</p>
                  </div>
                </article>
              ))}
            </div>

            {audiusLoading && audiusSongs.length > 0 && (
              <p className="audius-loading-more" role="status">
                Loading more tracks...
              </p>
            )}

            {audiusHasMore && !audiusLoading && (
              <div className="audius-load-more-wrap">
                <button
                  className="audius-load-more"
                  type="button"
                  onClick={handleLoadMore}
                >
                  Load More Tracks <span aria-hidden="true">＋</span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Home;
