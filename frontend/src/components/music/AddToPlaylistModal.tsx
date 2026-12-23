
import type { Playlist } from '../../types/playlist';
import './AddToPlaylistModal.css';

interface AddToPlaylistModalProps {
  playlists: Playlist[];
  songTitle: string;
  onSelectPlaylist: (playlistId: number) => void;
  onClose: () => void;
}

function AddToPlaylistModal({
  playlists,
  songTitle,
  onSelectPlaylist,
  onClose
}: AddToPlaylistModalProps) {

  return (
    <div className="playlist-modal-overlay" onClick={onClose}>

      <div
        className="playlist-modal"
        onClick={(event) => event.stopPropagation()}
      >

        <div className="playlist-modal-header">
          <div>
            <h2>Add to Playlist</h2>
            <p>{songTitle}</p>
          </div>

          <button onClick={onClose} type="button">
            ×
          </button>
        </div>

        <div className="playlist-modal-list">

          {playlists.length > 0 ? (
            playlists.map((playlist) => (
              <button
                className="playlist-modal-item"
                key={playlist.id}
                onClick={() => onSelectPlaylist(playlist.id)}
                type="button"
              >
                <span className="playlist-modal-icon">🎵</span>

                <span className="playlist-modal-info">
                  <strong>{playlist.name}</strong>
                  <small>{playlist.songs.length} songs</small>
                </span>

                <span className="playlist-modal-add">+</span>
              </button>
            ))
          ) : (
            <p className="playlist-modal-empty">
              No playlists created yet. Create a playlist first.
            </p>
          )}

        </div>

      </div>

    </div>
  );
}

export default AddToPlaylistModal;
