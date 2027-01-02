import { useCallback, useEffect, useState } from "react";
import MusicCard from "../../components/music/MusicCard";
import {
  getRecommendations,
  type RecommendationFeed,
} from "../../Services/recommendationService";
import type { Song as PlayerSong } from "../../data/songs";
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
  const [feed, setFeed] = useState<RecommendationFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const songs: PlayerSong[] = (feed?.recommendations ?? []).map(({ song }) => ({
    id: song.id,
    title: song.title,
    artist: song.artistName,
    image: song.coverImage ?? "",
    audioUrl: song.audioUrl,
    lyrics: song.lyrics ?? undefined,
    youtubeVideoId: song.youtubeVideoId ?? undefined,
  }));

  const loadRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const nextFeed = await getRecommendations(24);
      setFeed(nextFeed);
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
      <header className="recommendations-hero">
        <div className="recommendations-hero-content">
          <span className="recommendations-eyebrow">✦ YOUR PERSONAL MUSIC MIX</span>
          <h1>Made for You</h1>
          <p>
            A changing collection shaped by the songs you love and the music you
            play.
          </p>
          {feed && <p className="recommendations-feed-message">{feed.message}</p>}
        </div>
        <div className="recommendations-hero-icon" aria-hidden="true">♫</div>
      </header>

      {feed?.personalized && (
        <section className="recommendations-insights" aria-label="Your music taste">
          <div className="recommendations-insight-card">
            <span className="recommendations-insight-value">{feed.likedSongCount}</span>
            <span className="recommendations-insight-label">Liked songs used</span>
          </div>
          <div className="recommendations-insight-card">
            <span className="recommendations-insight-value">{feed.listeningHistoryCount}</span>
            <span className="recommendations-insight-label">Recent tracks analyzed</span>
          </div>
          <div className="recommendations-insight-card recommendations-insight-wide">
            <span className="recommendations-insight-label">Your top genres</span>
            <div className="recommendations-chips">
              {feed.topGenres.length > 0
                ? feed.topGenres.map((genre) => <span key={genre}>{genre}</span>)
                : <span>Exploring your taste</span>}
            </div>
          </div>
          <div className="recommendations-insight-card recommendations-insight-wide">
            <span className="recommendations-insight-label">Artists you enjoy</span>
            <div className="recommendations-chips">
              {feed.topArtists.length > 0
                ? feed.topArtists.map((artist) => <span key={artist}>{artist}</span>)
                : <span>Discovering artists</span>}
            </div>
          </div>
        </section>
      )}

      <div className="recommendations-heading">
        <div>
          <span className="recommendations-section-kicker">LISTEN NEXT</span>
          <h2>Your recommendations</h2>
          <p>Fresh tracks selected from your approved music catalogue.</p>
        </div>
        <button
          className="recommendations-refresh"
          onClick={() => void loadRecommendations()}
          disabled={loading}
          type="button"
        >
          {loading ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>

      {loading && (
        <div className="recommendations-message" role="status">
          <div className="recommendations-loader" />
          <p>Finding music you'll love…</p>
        </div>
      )}

      {!loading && error && (
        <div className="recommendations-message recommendations-error" role="alert">
          <h3>We couldn't load your mix</h3>
          <p>{error}</p>
          <button onClick={() => void loadRecommendations()} type="button">Try again</button>
        </div>
      )}

      {!loading && !error && songs.length === 0 && (
        <div className="recommendations-message">
          <div className="recommendations-empty-icon" aria-hidden="true">♫</div>
          <h3>Your next favorite starts here</h3>
          <p>
            There are no new eligible tracks to recommend right now. Like songs,
            explore the catalogue, or come back after more music is added.
          </p>
          <button onClick={() => void loadRecommendations()} type="button">
            Refresh recommendations
          </button>
        </div>
      )}

      {!loading && !error && songs.length > 0 && (
        <>
          <div className="recommendations-count">
            {songs.length} {songs.length === 1 ? "track" : "tracks"} selected for you
          </div>
          <div className="recommendations-grid">
            {feed?.recommendations.map(({ song, reason }, index) => {
              const playerSong = songs[index];
              return (
                <MusicCard
                  key={song.id}
                  title={song.title}
                  artist={song.artistName}
                  image={song.coverImage ?? ""}
                  onPlay={() => onPlay(playerSong, songs)}
                  isLiked={likedSongs.includes(song.id)}
                  onToggleLike={() => onToggleLike(song.id)}
                  onAddToPlaylist={() => onAddToPlaylist(playerSong)}
                  recommendationReason={reason}
                />
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export default Recommendations;
