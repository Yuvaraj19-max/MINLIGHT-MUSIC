
import MusicCard from '../../components/music/MusicCard';
import type { Song } from '../../data/songs';
import './RecentlyPlayed.css';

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
  onAddToPlaylist
}: RecentlyPlayedProps) {

  return (
    <div className="recently-played-page">

      <div className="recently-played-header">
        <p>YOUR LISTENING HISTORY</p>
        <h1>Recently Played 🎧</h1>
        <p>{recentlyPlayed.length} recently played songs</p>
      </div>

      <div className="music-grid">

        {recentlyPlayed.length > 0 ? (
          recentlyPlayed.map((song) => (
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
          ))
        ) : (
          <div className="empty-recently-played">
            <h2>No listening history yet</h2>
            <p>Play some music and your history will appear here.</p>
          </div>
        )}

      </div>

    </div>
  );
}

export default RecentlyPlayed;
