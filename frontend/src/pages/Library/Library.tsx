import type { Song } from '../../data/songs';
import type { Playlist } from '../../types/playlist';
import './Library.css';

interface LibraryProps {
  recentlyPlayed: Song[];
  likedSongs: number[];
  songs: Song[];
  playlists: Playlist[];
  onPlay: (song: Song, playlist: Song[]) => void;
  onNavigate: (page: string) => void;
}

function Library({
  recentlyPlayed,
  likedSongs,
  songs,
  playlists,
  onPlay,
  onNavigate
}: LibraryProps) {
  const favouriteSongs = songs.filter((song) =>
    likedSongs.includes(song.id)
  );

  const recentSongs = recentlyPlayed.slice(0, 4);
  const favouritePreview = favouriteSongs.slice(0, 4);
  const playlistPreview = playlists.slice(0, 4);

  return (
    <div className="library-page">
      <header className="library-header">
        <div>
          <span className="library-eyebrow">YOUR MUSIC SPACE</span>
          <h1>Your Library</h1>
          <p>Your music, your collections, all in one place.</p>
        </div>
      </header>

      {/* Library statistics */}
      <section className="library-stats">
        <div className="library-stat-card">
          <span className="library-stat-icon">🎧</span>
          <div>
            <h2>{recentlyPlayed.length}</h2>
            <p>Recently Played</p>
          </div>
        </div>

        <div className="library-stat-card">
          <span className="library-stat-icon">❤️</span>
          <div>
            <h2>{favouriteSongs.length}</h2>
            <p>Liked Songs</p>
          </div>
        </div>

        <div className="library-stat-card">
          <span className="library-stat-icon">♫</span>
          <div>
            <h2>{playlists.length}</h2>
            <p>Playlists</p>
          </div>
        </div>
      </section>

      {/* Quick navigation */}
      <section className="library-quick-section">
        <h2>Quick Access</h2>

        <div className="library-quick-grid">
          <button
            className="library-quick-card quick-purple"
            onClick={() => onNavigate('recent')}
            type="button"
          >
            <span>🎧</span>
            <div>
              <strong>Recently Played</strong>
              <small>Listen again</small>
            </div>
            <span className="quick-arrow">→</span>
          </button>

          <button
            className="library-quick-card quick-pink"
            onClick={() => onNavigate('favourites')}
            type="button"
          >
            <span>❤️</span>
            <div>
              <strong>Favourites</strong>
              <small>Your liked music</small>
            </div>
            <span className="quick-arrow">→</span>
          </button>

          <button
            className="library-quick-card quick-blue"
            onClick={() => onNavigate('playlists')}
            type="button"
          >
            <span>♫</span>
            <div>
              <strong>Your Playlists</strong>
              <small>Your collections</small>
            </div>
            <span className="quick-arrow">→</span>
          </button>
        </div>
      </section>

      {/* Recently Played */}
      <section className="library-section">
        <div className="library-section-heading">
          <div>
            <h2>Recently Played</h2>
            <p>Pick up where you left off.</p>
          </div>

          <button
            onClick={() => onNavigate('recent')}
            type="button"
          >
            See all →
          </button>
        </div>

        {recentSongs.length > 0 ? (
          <div className="library-song-list">
            {recentSongs.map((song, index) => (
              <button
                className="library-song-row"
                key={song.id}
                onClick={() => onPlay(song, recentlyPlayed)}
                type="button"
              >
                <span className="library-song-number">
                  {index + 1}
                </span>

                <img src={song.image} alt={song.title} />

                <div className="library-song-info">
                  <strong>{song.title}</strong>
                  <small>{song.artist}</small>
                </div>

                <span className="library-row-play">▶</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="library-empty">
            No listening history yet. Start playing music!
          </p>
        )}
      </section>

      {/* Liked Songs */}
      <section className="library-section">
        <div className="library-section-heading">
          <div>
            <h2>Liked Songs</h2>
            <p>Your personal favourites.</p>
          </div>

          <button
            onClick={() => onNavigate('favourites')}
            type="button"
          >
            See all →
          </button>
        </div>

        {favouritePreview.length > 0 ? (
          <div className="library-mini-grid">
            {favouritePreview.map((song) => (
              <button
                className="library-mini-card"
                key={song.id}
                onClick={() => onPlay(song, favouriteSongs)}
                type="button"
              >
                <img src={song.image} alt={song.title} />
                <strong>{song.title}</strong>
                <small>{song.artist}</small>
              </button>
            ))}
          </div>
        ) : (
          <p className="library-empty">
            No liked songs yet. Tap the heart on a song to save it.
          </p>
        )}
      </section>

      {/* Created Playlists */}
      <section className="library-section">
        <div className="library-section-heading">
          <div>
            <h2>Your Playlists</h2>
            <p>Collections created by you.</p>
          </div>

          <button
            onClick={() => onNavigate('playlists')}
            type="button"
          >
            See all →
          </button>
        </div>

        {playlistPreview.length > 0 ? (
          <div className="library-mini-grid">
            {playlistPreview.map((playlist) => (
              <button
                className="library-mini-card library-playlist-card"
                key={playlist.id}
                onClick={() => onNavigate('playlists')}
                type="button"
              >
                <div className="library-playlist-cover">♫</div>
                <strong>{playlist.name}</strong>
                <small>{playlist.songs.length} songs</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="library-empty playlist-empty">
            <p>You haven't created any playlists yet.</p>
            <button
              onClick={() => onNavigate('playlists')}
              type="button"
            >
              + Create Playlist
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default Library;