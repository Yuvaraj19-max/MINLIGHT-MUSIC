import "./Albums.css";
import { useEffect, useState } from "react";
import MusicCard from "../../components/music/MusicCard";
import type { Song } from "../../data/songs";
import { getAlbums, type Album } from "../../Services/albumService";
import { getSongsByAlbum } from "../../Services/songService";

interface AlbumsProps {
  likedSongs: number[];
  onToggleLike: (songId: number) => void;
  onPlay: (song: Song, playlist: Song[]) => void;
  onAddToPlaylist: (song: Song) => void;
}

function Albums({
  likedSongs,
  onToggleLike,
  onPlay,
  onAddToPlaylist,
}: AlbumsProps) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [albumSongs, setAlbumSongs] = useState<Song[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);

  const [loading, setLoading] = useState(true);
  const [songsLoading, setSongsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAlbums = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAlbums();
        setAlbums(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load albums.");
      } finally {
        setLoading(false);
      }
    };

    loadAlbums();
  }, []);

  const openAlbum = async (album: Album) => {
    try {
      setSelectedAlbum(album);
      setSongsLoading(true);
      setError("");
      setAlbumSongs([]);

      const response = await getSongsByAlbum(album.id);

      const mappedSongs: Song[] = response.content.map((song) => ({
        id: song.id,
        title: song.title,
        artist: song.artistName,
        image: song.coverImage ?? "",
        audioUrl: song.audioUrl,
      }));

      setAlbumSongs(mappedSongs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load album songs.",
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
    return <div style={pageStyle}>Loading albums...</div>;
  }

  if (error && !selectedAlbum) {
    return <div style={pageStyle}>Error: {error}</div>;
  }

  return (
    <div style={pageStyle}>
      {selectedAlbum ? (
        <>
          <button
            onClick={() => {
              setSelectedAlbum(null);
              setAlbumSongs([]);
              setError("");
            }}
            style={{
              background: "#302044",
              color: "#ffffff",
              border: "none",
              padding: "10px 18px",
              borderRadius: "8px",
              cursor: "pointer",
              marginBottom: "24px",
            }}
          >
            ← Back to Albums
          </button>

          <h1>{selectedAlbum.title}</h1>
          <p>{selectedAlbum.artistName || "Unknown Artist"}</p>

          {selectedAlbum.releaseDate && (
            <p>Release Date: {selectedAlbum.releaseDate}</p>
          )}

          {songsLoading ? (
            <p>Loading songs...</p>
          ) : error ? (
            <p>Error: {error}</p>
          ) : albumSongs.length === 0 ? (
            <p>No approved songs available in this album yet.</p>
          ) : (
            <div className="music-grid">
              {albumSongs.map((song) => (
                <MusicCard
                  key={song.id}
                  title={song.title}
                  artist={song.artist}
                  image={song.image}
                  onPlay={() => onPlay(song, albumSongs)}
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
          <h1>Albums</h1>
          <p>Explore albums from MINLIGHT MUSIC.</p>

          {albums.length === 0 ? (
            <p>No albums available yet.</p>
          ) : (
            <div className="music-grid">
              {albums.map((album) => (
                <button
                  key={album.id}
                  onClick={() => openAlbum(album)}
                  style={{
                    background: "#21182f",
                    border: "1px solid #39294d",
                    borderRadius: "12px",
                    padding: "12px",
                    color: "#ffffff",
                    textAlign: "left",
                    cursor: "pointer",
                    width: "100%",
                  }}
                >
                  {album.coverImage ? (
                    <img
                      src={album.coverImage}
                      alt={album.title}
                      style={{
                        width: "100%",
                        aspectRatio: "1",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        aspectRatio: "1",
                        background: "#39294d",
                        borderRadius: "8px",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      No Cover
                    </div>
                  )}

                  <h3>{album.title}</h3>
                  <p>{album.artistName || "Unknown Artist"}</p>
                  {album.releaseDate && <small>{album.releaseDate}</small>}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Albums;
