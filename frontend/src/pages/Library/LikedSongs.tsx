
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
      <div className="page-heading">
        <h1>❤️ Your Favourites</h1>
        <p>Your liked songs in one place.</p>
      </div>

      {favouriteSongs.length > 0 ? (
        <div className="music-grid">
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
        <p className="liked-empty-message">
          You haven't liked any songs yet. Tap the heart on a song to add it here.
        </p>
      )}
    </section>
  );
}

export default LikedSongs;
