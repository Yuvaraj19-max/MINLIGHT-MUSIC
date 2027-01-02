import type { Song } from "../../data/songs";
import MusicCard from "../../components/music/MusicCard";
import "./LikedSongs.css";

interface LikedSongsProps {
  songs: Song[];
  onPlay: (song: Song, playlist: Song[]) => void;
  onToggleLike: (songId: number) => void;
  onAddToPlaylist: (song: Song) => void;
}

function LikedSongs({
  songs,
  onPlay,
  onToggleLike,
  onAddToPlaylist,
}: LikedSongsProps) {
  const favouriteSongs = songs;

  return (
    <section className="liked-songs-page">
      <div className="liked-hero">
        <div className="liked-hero-content">
          <span className="liked-eyebrow">YOUR PERSONAL COLLECTION</span>

          <h1>Liked Songs</h1>

          <p>
            All the music you love, together in one place. Your favourites,
            always within reach.
          </p>

          <div className="liked-hero-meta">
            <span className="liked-heart-icon">♥</span>
            <span>
              {favouriteSongs.length}{" "}
              {favouriteSongs.length === 1 ? "song" : "songs"} saved
            </span>
          </div>

          {favouriteSongs.length > 0 && (
            <button
              className="liked-play-all"
              onClick={() => onPlay(favouriteSongs[0], favouriteSongs)}
            >
              <span>▶</span>
              Play All
            </button>
          )}
        </div>

        <div className="liked-hero-art">
          <div className="liked-art-glow" />
          <div className="liked-art-circle">
            <span>♥</span>
          </div>
          <div className="liked-art-spark spark-one">✦</div>
          <div className="liked-art-spark spark-two">✧</div>
        </div>
      </div>

      <div className="liked-section-heading">
        <div>
          <span className="liked-section-label">YOUR MUSIC</span>
          <h2>Favourite Tracks</h2>
        </div>

        <span className="liked-count">{favouriteSongs.length} TRACKS</span>
      </div>

      {favouriteSongs.length > 0 ? (
        <div className="liked-music-grid">
          {favouriteSongs.map((song) => (
            <MusicCard
              key={song.id}
              title={song.title}
              artist={song.artist}
              image={song.image}
              onPlay={() => onPlay(song, favouriteSongs)}
              isLiked={true}
              onToggleLike={() => onToggleLike(song.id)}
              onAddToPlaylist={() => onAddToPlaylist(song)}
            />
          ))}
        </div>
      ) : (
        <div className="liked-empty">
          <div className="liked-empty-icon">♡</div>
          <h2>Your collection is waiting</h2>
          <p>
            You haven't liked any songs yet. Explore your music and tap the
            heart on songs you love.
          </p>
        </div>
      )}
    </section>
  );
}

export default LikedSongs;
