
import { useEffect, useState } from "react";
import MusicCard from "../../components/music/MusicCard";
import type { Song } from "../../data/songs";
import { getGenres, type Genre } from "../../Services/genreService";
import { getSongsByGenre } from "../../Services/songService";

interface GenresProps {
  likedSongs: number[];
  onToggleLike: (songId: number) => void;
  onPlay: (song: Song, playlist: Song[]) => void;
  onAddToPlaylist: (song: Song) => void;
}

function Genres({
  likedSongs,
  onToggleLike,
  onPlay,
  onAddToPlaylist,
}: GenresProps) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreSongs, setGenreSongs] = useState<Song[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [loading, setLoading] = useState(true);
  const [songsLoading, setSongsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadGenres = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getGenres();
        setGenres(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load genres."
        );
      } finally {
        setLoading(false);
      }
    };

    loadGenres();
  }, []);

  const openGenre = async (genre: Genre) => {
    try {
      setSelectedGenre(genre);
      setSongsLoading(true);
      setError("");
      setGenreSongs([]);

      const response = await getSongsByGenre(genre.id);

      const mappedSongs: Song[] = response.content.map((song) => ({
        id: song.id,
        title: song.title,
        artist: song.artistName,
        image: song.coverImage ?? "",
        audioUrl: song.audioUrl,
      }));

      setGenreSongs(mappedSongs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load genre songs."
      );
    } finally {
      setSongsLoading(false);
    }
  };

  const pageStyle: React.CSSProperties = {
    color: "#ffffff",
    padding: "28px",
  };

  if (loading) {
    return <div style={pageStyle}>Loading genres...</div>;
  }

  if (error && !selectedGenre) {
    return <div style={pageStyle}>Error: {error}</div>;
  }

  return (
    <div style={pageStyle}>
      {selectedGenre ? (
        <>
          <button
            onClick={() => {
              setSelectedGenre(null);
              setGenreSongs([]);
              setError("");
            }}
            style={{
              background: "#302044",
              color: "#fff",
              border: "none",
              padding: "10px 18px",
              borderRadius: "8px",
              cursor: "pointer",
              marginBottom: "24px",
            }}
          >
            ← Back to Genres
          </button>

          <h1>{selectedGenre.name}</h1>

          {songsLoading ? (
            <p>Loading songs...</p>
          ) : error ? (
            <p>Error: {error}</p>
          ) : genreSongs.length === 0 ? (
            <p>No approved songs available in this genre yet.</p>
          ) : (
            <div className="music-grid">
              {genreSongs.map((song) => (
                <MusicCard
                  key={song.id}
                  title={song.title}
                  artist={song.artist}
                  image={song.image}
                  onPlay={() => onPlay(song, genreSongs)}
                  isLiked={likedSongs.includes(song.id)}
                  onToggleLike={() => onToggleLike(song.id)}
                  onAddToPlaylist={() => onAddToPlaylist(song)}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <h1>Genres</h1>
          <p>Explore music by genre on MINLIGHT MUSIC.</p>

          {genres.length === 0 ? (
            <p>No genres available yet.</p>
          ) : (
            <div className="music-grid">
              {genres.map((genre) => (
                <button
                  key={genre.id}
                  onClick={() => openGenre(genre)}
                  style={{
                    background: "#21182f",
                    border: "1px solid #39294d",
                    borderRadius: "12px",
                    padding: "20px",
                    color: "#fff",
                    textAlign: "left",
                    cursor: "pointer",
                    width: "100%",
                  }}
                >
                  <h3>{genre.name}</h3>
                  <p>Explore songs →</p>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Genres;
