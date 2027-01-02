import "./Albums.css";
import { useEffect, useState } from "react";
import MusicCard from "../../components/music/MusicCard";
import type { Song } from "../../data/songs";
import { getAlbums, type Album } from "../../Services/albumService";
import { getSongsByAlbum } from "../../Services/songService";
import "./Albums.css";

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
    let isActive = true;

    const loadAlbums = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAlbums();

        if (isActive) {
          setAlbums(data);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof Error ? err.message : "Unable to load albums.",
          );
        }
        setError(err instanceof Error ? err.message : "Unable to load albums.");
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadAlbums();

    return () => {
      isActive = false;
    };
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
        image: song.coverImage ?? album.coverImage ?? "",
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

  const closeAlbum = () => {
    setSelectedAlbum(null);
    setAlbumSongs([]);
    setError("");
  };

  if (loading) {
    return (
      <main className="albums-page">
        <div className="albums-state">
          <span className="albums-spinner" />
          <p>Discovering your albums...</p>
        </div>
      </main>
    );
  }

  if (error && !selectedAlbum) {
    return (
      <main className="albums-page">
        <div className="albums-state albums-error">
          <span className="albums-state-icon">!</span>
          <h2>Unable to load albums</h2>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="albums-page">
      {selectedAlbum ? (
        <section className="album-detail">
          <button
            type="button"
            className="albums-back-button"
            onClick={closeAlbum}
          >
            <span aria-hidden="true">←</span>
            Back to Albums
          </button>

          <header className="album-detail-header">
            <div className="album-detail-art">
              {selectedAlbum.coverImage ? (
                <img
                  src={selectedAlbum.coverImage}
                  alt={`${selectedAlbum.title} cover`}
                />
              ) : (
                <div className="album-art-placeholder">♫</div>
              )}
            </div>

            <div className="album-detail-info">
              <p className="albums-eyebrow">ALBUM COLLECTION</p>
              <h1>{selectedAlbum.title}</h1>
              <p className="album-detail-artist">
                {selectedAlbum.artistName || "Unknown Artist"}
              </p>

              {selectedAlbum.releaseDate && (
                <span className="album-release-date">
                  Released {selectedAlbum.releaseDate}
                </span>
              )}

              <span className="album-song-count">
                {albumSongs.length} {albumSongs.length === 1 ? "song" : "songs"}
              </span>
            </div>
          </header>

          <div className="album-detail-divider" />

          <div className="album-songs-heading">
            <div>
              <p className="albums-eyebrow">LISTEN AND ENJOY</p>
              <h2>Tracks in this album</h2>
            </div>
          </div>

          {songsLoading ? (
            <div className="albums-state">
              <span className="albums-spinner" />
              <p>Loading album songs...</p>
            </div>
          ) : error ? (
            <div className="albums-state albums-error">
              <h3>Unable to load songs</h3>
              <p>{error}</p>
            </div>
          ) : albumSongs.length === 0 ? (
            <div className="albums-state">
              <span className="albums-state-icon">♫</span>
              <h3>No songs available yet</h3>
              <p>No approved songs are available in this album.</p>
            </div>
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
        </section>
      ) : (
        <section className="albums-library">
          <header className="albums-hero">
            <div className="albums-hero-content">
              <p className="albums-eyebrow">YOUR MUSIC COLLECTION</p>
              <h1>Discover Albums</h1>
              <p>
                Explore albums, discover artists, and enjoy your favourite music
                in one place.
              </p>
            </div>

            <div className="albums-hero-icon" aria-hidden="true">
              ♫
            </div>
          </header>

          <div className="albums-section-heading">
            <div>
              <p className="albums-eyebrow">EXPLORE YOUR LIBRARY</p>
              <h2>All Albums</h2>
            </div>

            <span className="albums-count">
              {albums.length} {albums.length === 1 ? "album" : "albums"}
            </span>
          </div>

          {albums.length === 0 ? (
            <div className="albums-state">
              <span className="albums-state-icon">♫</span>
              <h3>Your album collection is waiting</h3>
              <p>Albums will appear here when they become available.</p>
            </div>
          ) : (
            <div className="albums-grid">
              {albums.map((album) => (
                <button
                  type="button"
                  key={album.id}
                  className="album-card"
                  onClick={() => openAlbum(album)}
                  aria-label={`Open ${album.title} by ${album.artistName || "Unknown Artist"}`}
                >
                  <div className="album-card-art">
                    {album.coverImage ? (
                      <img
                        src={album.coverImage}
                        alt={`${album.title} cover`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="album-art-placeholder">♫</div>
                    )}

                    <span className="album-card-play" aria-hidden="true">
                      ▶
                    </span>
                  </div>

                  <div className="album-card-info">
                    <h3>{album.title}</h3>
                    <p>{album.artistName || "Unknown Artist"}</p>

                    {album.releaseDate && <span>{album.releaseDate}</span>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Albums;
