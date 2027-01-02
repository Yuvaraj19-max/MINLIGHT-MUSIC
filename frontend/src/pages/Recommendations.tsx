import { useCallback, useEffect, useState } from "react";
import MusicCard from "../components/music/MusicCard";
import { getRecommendations } from "../Services/recommendationService";
import type { Song as BackendSong } from "../Services/songService";
import type { Song as PlayerSong } from "../data/songs";
import "./Recommendations.css";

interface RecommendationsProps {
  likedSongs: number[];
  onPlay: (song: PlayerSong, songs: PlayerSong[]) => void;
  onToggleLike: (songId: number) => void;
  onAddToPlaylist: (song: PlayerSong) => void;
}

function Recommendations({
  likedSongs,
  onPlay,
  onToggleLike,
  onAddToPlaylist,
}: RecommendationsProps) {
  const [songs, setSongs] = useState<PlayerSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const feed = await getRecommendations();
      const backendSongs: BackendSong[] = feed.recommendations.map((item) => item.song);

      const mappedSongs: PlayerSong[] = backendSongs.map((song) => ({
        id: song.id,
        title: song.title,
        artist: song.artistName,
        image: song.coverImage,
        audioUrl: song.audioUrl,
        lyrics: song.lyrics ?? undefined,
        youtubeVideoId: song.youtubeVideoId,
      }));

      setSongs(mappedSongs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your recommendations.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
  const timeoutId = window.setTimeout(() => {
    void loadRecommendations();
  }, 0);

  return () => window.clearTimeout(timeoutId);
}, [loadRecommendations]);

  return (
    <section className="recommendations-page">
      <div className="recommendations-hero">
        <div className="recommendations-hero-content">
          <span className="recommendations-eyebrow">
            ✦ PERSONALIZED FOR YOU
          </span>

          <h1>Made for You</h1>

          <p>Discover music inspired by your favorites and listening habits.</p>
        </div>

        <div className="recommendations-hero-icon">♫</div>
      </div>

      <div className="recommendations-heading">
        <div>
          <h2>Your Recommendations</h2>
          <p>Music selected around your taste.</p>
        </div>

        <button
          className="recommendations-refresh"
          onClick={() => void loadRecommendations()}
          disabled={loading}
          type="button"
        >
          ↻ {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading && (
        <div className="recommendations-message">
          <div className="recommendations-loader" />
          <p>Finding music you'll love...</p>
        </div>
      )}

      {!loading && error && (
        <div className="recommendations-message recommendations-error">
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button onClick={() => void loadRecommendations()} type="button">
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && songs.length === 0 && (
        <div className="recommendations-message">
          <div className="recommendations-empty-icon">♫</div>
          <h3>Your music journey starts here</h3>
          <p>
            Like some songs and listen to more music to build your personalized
            recommendations.
          </p>
          <button onClick={() => void loadRecommendations()} type="button">
            Refresh Recommendations
          </button>
        </div>
      )}

      {!loading && !error && songs.length > 0 && (
        <>
          <div className="recommendations-count">
            {songs.length} songs selected for you
          </div>

          <div className="recommendations-grid">
            {songs.map((song) => (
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
        </>
      )}
    </section>
  );
}

export default Recommendations;
