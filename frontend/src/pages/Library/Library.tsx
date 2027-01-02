import type { Song } from "../../data/songs";
import type { Playlist } from "../../types/playlist";
import "./Library.css";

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
  onNavigate,
}: LibraryProps) {
  const favouriteSongs = songs.filter((song) => likedSongs.includes(song.id));

  const recentSongs = recentlyPlayed.slice(0, 4);
  const favouritePreview = favouriteSongs.slice(0, 4);
  const playlistPreview = playlists.slice(0, 4);

  return (
    <main className="library-page">
      {/* Hero */}
      <section className="library-hero">
        <div className="library-hero-content">
          <span className="library-eyebrow">YOUR PERSONAL MUSIC WORLD</span>
          <h1>
            Your Library<span>.</span>
          </h1>
          <p>
            Everything you love, collected in one place. Revisit your favourites
            and continue your musical journey.
          </p>

          <div className="library-hero-meta">
            <span>♫</span>
            <strong>{songs.length}</strong> songs available
            <i />
            <strong>{playlists.length}</strong> playlists
          </div>

          <button
            className="library-hero-button"
            onClick={() => onNavigate("playlists")}
            type="button"
          >
            Explore Collections <span>→</span>
          </button>
        </div>

        <div className="library-hero-art">
          <div className="library-art-glow" />
          <div className="library-art-ring library-ring-one" />
          <div className="library-art-ring library-ring-two" />
          <div className="library-art-disc">
            <div className="library-disc-center">♫</div>
          </div>
          <span className="library-art-star star-one">✦</span>
          <span className="library-art-star star-two">✧</span>
          <span className="library-art-star star-three">✦</span>
        </div>
      </section>

      {/* Statistics */}
      <section className="library-stats">
        <div className="library-stat-card stat-purple">
          <div className="library-stat-icon">🎧</div>
          <div>
            <h2>{recentlyPlayed.length}</h2>
            <p>Recently Played</p>
            <small>Your listening history</small>
          </div>
        </div>

        <div className="library-stat-card stat-pink">
          <div className="library-stat-icon">♥</div>
          <div>
            <h2>{favouriteSongs.length}</h2>
            <p>Liked Songs</p>
            <small>Your favourite tracks</small>
          </div>
        </div>

        <div className="library-stat-card stat-blue">
          <div className="library-stat-icon">♫</div>
          <div>
            <h2>{playlists.length}</h2>
            <p>Playlists</p>
            <small>Your personal collections</small>
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="library-quick-section">
        <div className="library-section-heading">
          <div>
            <span className="library-section-label">JUMP RIGHT IN</span>
            <h2>Quick Access</h2>
          </div>
        </div>

        <div className="library-quick-grid">
          <button
            className="library-quick-card quick-purple"
            onClick={() => onNavigate("recent")}
            type="button"
          >
            <span className="library-quick-icon">🎧</span>
            <div>
              <strong>Recently Played</strong>
              <small>Listen again</small>
            </div>
            <span className="quick-arrow">→</span>
          </button>

          <button
            className="library-quick-card quick-pink"
            onClick={() => onNavigate("favourites")}
            type="button"
          >
            <span className="library-quick-icon">♥</span>
            <div>
              <strong>Favourites</strong>
              <small>Your liked music</small>
            </div>
            <span className="quick-arrow">→</span>
          </button>

          <button
            className="library-quick-card quick-blue"
            onClick={() => onNavigate("playlists")}
            type="button"
          >
            <span className="library-quick-icon">♫</span>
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
            <span className="library-section-label">
              PICK UP WHERE YOU LEFT OFF
            </span>
            <h2>Recently Played</h2>
            <p>Your latest listening sessions.</p>
          </div>

          <button
            className="library-see-all"
            onClick={() => onNavigate("recent")}
            type="button"
          >
            See all <span>→</span>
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
                  {String(index + 1).padStart(2, "0")}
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
          <div className="library-empty">
            <span>♫</span>
            <h3>Your listening journey starts here</h3>
            <p>Play some music and your recent tracks will appear here.</p>
          </div>
        )}
      </section>

      {/* Liked Songs */}
      <section className="library-section">
        <div className="library-section-heading">
          <div>
            <span className="library-section-label">SAVED WITH LOVE</span>
            <h2>Liked Songs</h2>
            <p>Your personal favourites.</p>
          </div>

          <button
            className="library-see-all"
            onClick={() => onNavigate("favourites")}
            type="button"
          >
            See all <span>→</span>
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
                <div className="library-mini-image">
                  <img src={song.image} alt={song.title} />
                  <span className="library-mini-play">▶</span>
                </div>
                <strong>{song.title}</strong>
                <small>{song.artist}</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="library-empty">
            <span>♥</span>
            <h3>No favourites yet</h3>
            <p>Tap the heart on any song to add it to your collection.</p>
          </div>
        )}
      </section>

      {/* Playlists */}
      <section className="library-section">
        <div className="library-section-heading">
          <div>
            <span className="library-section-label">MADE BY YOU</span>
            <h2>Your Playlists</h2>
            <p>Collections created by you.</p>
          </div>

          <button
            className="library-see-all"
            onClick={() => onNavigate("playlists")}
            type="button"
          >
            See all <span>→</span>
          </button>
        </div>

        {playlistPreview.length > 0 ? (
          <div className="library-mini-grid">
            {playlistPreview.map((playlist, index) => (
              <button
                className="library-mini-card library-playlist-card"
                key={playlist.id}
                onClick={() => onNavigate("playlists")}
                type="button"
              >
                <div
                  className={`library-playlist-cover playlist-cover-${index % 4}`}
                >
                  <span>♫</span>
                  <i>✦</i>
                </div>
                <strong>{playlist.name}</strong>
                <small>{playlist.songs.length} songs</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="library-empty playlist-empty">
            <span>♫</span>
            <h3>Create your first playlist</h3>
            <p>Organise your favourite tracks into your own collections.</p>
            <button onClick={() => onNavigate("playlists")} type="button">
              + Create Playlist
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Library;
