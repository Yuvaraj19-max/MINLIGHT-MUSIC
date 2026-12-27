import MusicCard from "../../components/music/MusicCard";
import type { Song } from "../../data/songs";
import "./RecentlyPlayed.css";

interface RecentlyPlayedProps {
  recentlyPlayed: Song[];
  onPlay: (song: Song, playlist: Song[]) => void;
  likedSongs: number[];
  onToggleLike: (songId: number) => void;
  onAddToPlaylist: (song: Song) => void;
}

function RecentlyPlayed({
  recentlyPlayed,
  onPlay,
  likedSongs,
  onToggleLike,
  onAddToPlaylist,
}: RecentlyPlayedProps) {
  return (
    <section className="recently-played-page">
      <div className="recent-hero">
        <div className="recent-hero-content">
          <span className="recent-eyebrow">YOUR LISTENING JOURNEY</span>

          <h1>Recently Played</h1>

          <p>
            Revisit the tracks you've been enjoying. Your musical journey, all
            in one place.
          </p>

          <div className="recent-hero-meta">
            <span className="recent-headphone-icon">♫</span>
            <span>
              {recentlyPlayed.length}{" "}
              {recentlyPlayed.length === 1 ? "track" : "tracks"} in your history
            </span>
          </div>

          {recentlyPlayed.length > 0 && (
            <button
              className="recent-play-all"
              onClick={() => onPlay(recentlyPlayed[0], recentlyPlayed)}
            >
              <span>▶</span>
              Play All
            </button>
          )}
        </div>

        <div className="recent-hero-art">
          <div className="recent-art-glow" />
          <div className="recent-art-circle">
            <span>♫</span>
          </div>
          <div className="recent-art-spark recent-spark-one">✦</div>
          <div className="recent-art-spark recent-spark-two">✧</div>
        </div>
      </div>

      <div className="recent-section-heading">
        <div>
          <span className="recent-section-label">YOUR ACTIVITY</span>
          <h2>Listening History</h2>
        </div>

        <span className="recent-count">{recentlyPlayed.length} TRACKS</span>
      </div>

      {recentlyPlayed.length > 0 ? (
        <div className="recent-music-grid">
          {recentlyPlayed.map((song) => (
            <MusicCard
              key={song.id}
              title={song.title}
              artist={song.artist}
              image={song.image}
              onPlay={() => onPlay(song, recentlyPlayed)}
              isLiked={likedSongs.includes(song.id)}
              onToggleLike={() => onToggleLike(song.id)}
              onAddToPlaylist={() => onAddToPlaylist(song)}
            />
          ))}
        </div>
      ) : (
        <div className="recent-empty">
          <div className="recent-empty-icon">♫</div>
          <h2>Your listening journey starts here</h2>
          <p>
            You haven't played any songs yet. Start exploring music and your
            listening history will appear here.
          </p>
        </div>
      )}
    </section>
  );
}

export default RecentlyPlayed;
