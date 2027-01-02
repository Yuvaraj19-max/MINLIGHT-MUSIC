
import "./AdminAlbumManager.css";
import { useCallback, useEffect, useState } from "react";

import {
  createAlbum,
  getAlbums,
  submitAlbumTrack,
  type Album,
} from "../../Services/albumService";

import { getGenres, type Genre } from "../../Services/genreService";
import {
  uploadAlbumCover,
  uploadAudio,
} from "../../Services/uploadService";

function AdminAlbumManager() {
  const [title, setTitle] = useState("");
  const [artistName, setArtistName] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [description, setDescription] = useState("");
  const [cover, setCover] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [albums, setAlbums] = useState<Album[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState("");

  const [trackTitle, setTrackTitle] = useState("");
  const [trackArtist, setTrackArtist] = useState("");
  const [trackGenreId, setTrackGenreId] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const [trackMessage, setTrackMessage] = useState("");
  const [trackError, setTrackError] = useState("");
  const [trackSaving, setTrackSaving] = useState(false);

  const refreshCatalog = useCallback(async () => {
    const [albumData, genreData] = await Promise.all([
      getAlbums(),
      getGenres(),
    ]);

    setAlbums(albumData);
    setGenres(genreData);
  }, []);

  useEffect(() => {
    let active = true;

    const loadCatalog = async () => {
      try {
        const [albumData, genreData] = await Promise.all([
          getAlbums(),
          getGenres(),
        ]);

        if (active) {
          setAlbums(albumData);
          setGenres(genreData);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load album data."
          );
        }
      }
    };

    void loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  const submitTrack = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setTrackSaving(true);
    setTrackError("");
    setTrackMessage("");

    try {
      if (!audioFile) {
        throw new Error("Choose an audio file.");
      }

      const audioUrl = await uploadAudio(audioFile);

      await submitAlbumTrack({
        title: trackTitle.trim(),
        artistName: trackArtist.trim(),
        audioUrl,
        coverImage: "",
        albumId: Number(selectedAlbumId),
        genreId: Number(trackGenreId),
      });

      setTrackTitle("");
      setTrackArtist("");
      setAudioFile(null);

      setTrackMessage(
        "Track submitted to this album. Approve it in Pending song submissions to make it public."
      );

      const input = document.getElementById(
        "album-track-audio"
      ) as HTMLInputElement | null;

      if (input) input.value = "";
    } catch (err) {
      setTrackError(
        err instanceof Error
          ? err.message
          : "Unable to add track."
      );
    } finally {
      setTrackSaving(false);
    }
  };

  const submit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      if (!cover) {
        throw new Error("Choose an album cover image.");
      }

      const coverImage = await uploadAlbumCover(cover);

      await createAlbum({
        title: title.trim(),
        artistName: artistName.trim(),
        coverImage,
        releaseDate: releaseDate || undefined,
        description: description.trim(),
      });

      setTitle("");
      setArtistName("");
      setReleaseDate("");
      setDescription("");
      setCover(null);

      const input = document.getElementById(
        "album-cover-file"
      ) as HTMLInputElement | null;

      if (input) input.value = "";

      setMessage(
        "Album created. Add tracks below; approve submitted tracks to publish them."
      );

      await refreshCatalog();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create album."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="admin-review-card admin-album-manager">

      {/* Album Header */}
      <div className="admin-review-header album-manager-header">
        <div>
          <span className="album-section-eyebrow">
            MUSIC LIBRARY
          </span>

          <h2>Create an album</h2>

          <p>
            Admin-only album publishing. Users can browse and
            play published albums.
          </p>
        </div>

        <span className="admin-preview-pill">
          ADMIN ONLY
        </span>
      </div>

      {/* Create Album Form */}
      <div className="album-form-section">
        <h3>Album information</h3>

        <p className="album-form-description">
          Add the album details and upload its cover artwork.
        </p>

        <form
          className="album-form"
          onSubmit={(event) => void submit(event)}
        >
          <div className="album-form-grid">

            <label className="album-field">
              Album title
              <input
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter album title"
              />
            </label>

            <label className="album-field">
              Artist name
              <input
                maxLength={150}
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="Enter artist name"
              />
            </label>

            <label className="album-field">
              Release date
              <input
                type="date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
              />
            </label>

            <label className="album-field">
              Album cover
              <input
                id="album-cover-file"
                required
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  setCover(e.target.files?.[0] ?? null)
                }
              />
            </label>

            <label className="album-field album-field-full">
              Description
              <textarea
                rows={4}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write something about this album..."
              />
            </label>
          </div>

          {error && (
            <p className="album-form-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="album-form-success" role="status">
              {message}
            </p>
          )}

          <button
            className="album-submit-btn"
            type="submit"
            disabled={saving}
          >
            {saving ? "Publishing..." : "Publish album"}
          </button>
        </form>
      </div>

      {/* Add Track Section */}
      <div className="album-track-section">

        <div className="album-track-heading">
          <span className="album-section-eyebrow">
            TRACK MANAGEMENT
          </span>

          <h3>Add a track to an album</h3>

          <p>
            Select an album and upload each track separately.
            Tracks enter the normal approval queue.
          </p>
        </div>

        <form
          className="album-form track-form"
          onSubmit={(event) => void submitTrack(event)}
        >
          <div className="album-form-grid">

            <label className="album-field">
              Album
              <select
                required
                value={selectedAlbumId}
                onChange={(e) => setSelectedAlbumId(e.target.value)}
              >
                <option value="">Select album</option>

                {albums.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="album-field">
              Track title
              <input
                required
                maxLength={150}
                value={trackTitle}
                onChange={(e) => setTrackTitle(e.target.value)}
                placeholder="Enter track title"
              />
            </label>

            <label className="album-field">
              Artist name
              <input
                required
                maxLength={150}
                value={trackArtist}
                onChange={(e) => setTrackArtist(e.target.value)}
                placeholder="Enter artist name"
              />
            </label>

            <label className="album-field">
              Genre
              <select
                required
                value={trackGenreId}
                onChange={(e) => setTrackGenreId(e.target.value)}
              >
                <option value="">Select genre</option>

                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="album-field album-field-full">
              Audio file
              <input
                id="album-track-audio"
                required
                type="file"
                accept="audio/*"
                onChange={(e) =>
                  setAudioFile(e.target.files?.[0] ?? null)
                }
              />
            </label>
          </div>

          {trackError && (
            <p className="album-form-error" role="alert">
              {trackError}
            </p>
          )}

          {trackMessage && (
            <p className="album-form-success" role="status">
              {trackMessage}
            </p>
          )}

          <button
            className="album-submit-btn track-submit-btn"
            type="submit"
            disabled={
              trackSaving ||
              albums.length === 0 ||
              genres.length === 0
            }
          >
            {trackSaving
              ? "Uploading track..."
              : "Add track to album"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default AdminAlbumManager;
