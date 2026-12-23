import { useState } from "react";
import type { Playlist } from "../../types/playlist";
import type { Song } from "../../data/songs";
import MusicCard from "../../components/music/MusicCard";
import "./Playlists.css";

interface PlaylistsProps {
  playlists: Playlist[];
  onCreatePlaylist: (name: string, description: string) => void;
  onPlay: (song: Song, songs: Song[]) => void;
  likedSongs: number[];
  onToggleLike: (songId: number) => void;
  onAddToPlaylist: (song: Song) => void;
  onRemoveSong: (playlistId: number, songId: number) => void;
  onRenamePlaylist: (playlistId: number, name: string) => void;
  onDeletePlaylist: (playlistId: number) => void;
}

function Playlists({
  playlists,
  onCreatePlaylist,
  onPlay,
  likedSongs,
  onToggleLike,
  onAddToPlaylist,
  onRemoveSong,
  onRenamePlaylist,
  onDeletePlaylist,
}: PlaylistsProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<number | null>(
    null,
  );

  const selectedPlaylist = playlists.find(
    (playlist) => playlist.id === selectedPlaylistId,
  );

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) return;

    onCreatePlaylist(name.trim(), description.trim());
    setName("");
    setDescription("");
  };

  const handleRename = (playlist: Playlist) => {
    const newName = window.prompt(
      "Enter the new playlist name:",
      playlist.name,
    );

    if (newName?.trim()) {
      onRenamePlaylist(playlist.id, newName.trim());
    }
  };

  const handleDelete = (playlist: Playlist) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${playlist.name}"?`,
    );

    if (confirmed) {
      onDeletePlaylist(playlist.id);
      setSelectedPlaylistId(null);
    }
  };

  if (selectedPlaylist) {
    return (
      <section className="playlists-page">
        <button
          className="playlist-back-button"
          onClick={() => setSelectedPlaylistId(null)}
          type="button"
        >
          ← Back to Playlists
        </button>

        <div className="playlist-details-header">
          <div className="playlist-cover-large">♫</div>

          <div className="playlist-details-info">
            <span>PLAYLIST</span>
            <h1>{selectedPlaylist.name}</h1>
            <p>{selectedPlaylist.description || "No description"}</p>
            <small>
              {selectedPlaylist.songs.length}{" "}
              {selectedPlaylist.songs.length === 1 ? "song" : "songs"}
            </small>

            <div className="playlist-actions">
              <button
                className="playlist-primary-button"
                type="button"
                disabled={selectedPlaylist.songs.length === 0}
                onClick={() =>
                  onPlay(selectedPlaylist.songs[0], selectedPlaylist.songs)
                }
              >
                ▶ Play Playlist
              </button>

              <button
                className="playlist-secondary-button"
                type="button"
                onClick={() => handleRename(selectedPlaylist)}
              >
                Rename
              </button>

              <button
                className="playlist-delete-button"
                type="button"
                onClick={() => handleDelete(selectedPlaylist)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        <h2 className="playlist-section-title">Songs</h2>

        {selectedPlaylist.songs.length > 0 ? (
          <div className="music-grid">
            {selectedPlaylist.songs.map((song) => (
              <div className="playlist-song-item" key={song.id}>
                <MusicCard
                  title={song.title}
                  artist={song.artist}
                  image={song.image}
                  onPlay={() => onPlay(song, selectedPlaylist.songs)}
                  isLiked={likedSongs.includes(song.id)}
                  onToggleLike={() => onToggleLike(song.id)}
                  onAddToPlaylist={() => onAddToPlaylist(song)}
                />

                <button
                  className="playlist-remove-song"
                  type="button"
                  onClick={() => onRemoveSong(selectedPlaylist.id, song.id)}
                >
                  Remove from playlist
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="playlist-empty-message">
            This playlist is empty. Add songs using the + button.
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="playlists-page">
      <div className="page-heading">
        <h1>Your Playlists</h1>
        <p>Create and manage your music collections.</p>
      </div>

      <form className="playlist-create-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Playlist name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />

        <button type="submit">+ Create Playlist</button>
      </form>

      {playlists.length > 0 ? (
        <div className="playlist-grid">
          {playlists.map((playlist) => (
            <div className="playlist-card" key={playlist.id}>
              <button
                className="playlist-card-open"
                type="button"
                onClick={() => setSelectedPlaylistId(playlist.id)}
              >
                <div className="playlist-cover">♫</div>
                <h3>{playlist.name}</h3>
                <p>{playlist.songs.length} songs</p>
              </button>

              <div className="playlist-card-actions">
                <button type="button" onClick={() => handleRename(playlist)}>
                  Rename
                </button>
                <button type="button" onClick={() => handleDelete(playlist)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="playlist-empty-message">
          You haven't created any playlists yet.
        </p>
      )}
    </section>
  );
}

export default Playlists;
