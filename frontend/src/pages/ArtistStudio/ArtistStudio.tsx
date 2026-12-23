import { useEffect, useState } from "react";
import "./ArtistStudio.css";

import { getGenres, type Genre } from "../../Services/genreService";
import { uploadAudio, uploadCover } from "../../Services/uploadService";
import { apiRequest } from "../../Services/api";
import { searchYouTubeSongs, type YouTubeSong } from "../../Services/songService";

interface ArtistSubmission {
  id: number;
  title: string;
  artistName: string;
  description: string | null;
  genreName: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}
function ArtistStudio() {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genreId, setGenreId] = useState("");
  const [description, setDescription] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [youtubeResults, setYoutubeResults] = useState<YouTubeSong[]>([]);
  const [selectedYouTube, setSelectedYouTube] = useState<YouTubeSong | null>(null);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [youtubeError, setYoutubeError] = useState("");
  const [submissions, setSubmissions] = useState<ArtistSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [genres, setGenres] = useState<Genre[]>([]);
  const [message, setMessage] = useState("");
  const [loadingGenres, setLoadingGenres] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingSongId, setDeletingSongId] = useState<number | null>(null);

  useEffect(() => {
    const loadGenres = async () => {
      try {
        const data = await getGenres();
        setGenres(data);

        if (data.length > 0) {
          setGenreId(String(data[0].id));
        }
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Could not load genres.",
        );
      } finally {
        setLoadingGenres(false);
      }
    };

    loadGenres();
  }, []);
  const loadSubmissions = async () => {
  try {
    setLoadingSubmissions(true);

    const response = await apiRequest<ArtistSubmission[]>(
     "/songs/my-submissions",
    );

    setSubmissions(response.data);
    setHistoryError("");
  } catch (error) {
    setHistoryError(
      error instanceof Error
        ? error.message
        : "Could not load submission history.",
    );
  } finally {
    setLoadingSubmissions(false);
  }
};

const handleDelete = async (songId: number) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this song?"
  );

  if (!confirmed) return;

  try {
    setDeletingSongId(songId);

    await apiRequest(`/songs/${songId}`, {
      method: "DELETE",
    });

    setMessage("Song deleted successfully!");
    await loadSubmissions();

  } catch (error) {
    setMessage(
      error instanceof Error
        ? error.message
        : "Failed to delete song."
    );
  } finally {
    setDeletingSongId(null);
  }
};
  useEffect(() => {
    void Promise.resolve().then(loadSubmissions);
  }, []);

  const handleYouTubeSearch = async () => {
    const query = `${title.trim()} ${artist.trim()}`.trim();
    if (!query) {
      setYoutubeError("Enter the track title and artist name first.");
      return;
    }
    try {
      setYoutubeLoading(true);
      setYoutubeError("");
      const result = await searchYouTubeSongs(query, "All", 8);
      setYoutubeResults(result.songs ?? []);
      if (!result.songs?.length) setYoutubeError("No embeddable YouTube videos found.");
    } catch (error) {
      setYoutubeError(error instanceof Error ? error.message : "YouTube search failed.");
    } finally {
      setYoutubeLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (!audioFile) {
      setMessage("Choose an audio file before submitting.");
      return;
    }

    if (!genreId) {
      setMessage("Please select a genre.");
      return;
    }

    const validAudioTypes = [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/x-wav",
      "audio/mp4",
      "audio/aac",
    ];

    const validAudioExtension = /\.(mp3|wav|m4a|aac)$/i.test(audioFile.name);

    if (!validAudioTypes.includes(audioFile.type) && !validAudioExtension) {
      setMessage("Please choose an MP3, WAV, M4A or AAC audio file.");
      return;
    }

    if (audioFile.size > 25 * 1024 * 1024) {
      setMessage("Audio file must be smaller than 25 MB.");
      return;
    }

    if (coverFile) {
      const validCoverTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!validCoverTypes.includes(coverFile.type)) {
        setMessage("Please choose a JPG, PNG or WEBP cover image.");
        return;
      }

      if (coverFile.size > 5 * 1024 * 1024) {
        setMessage("Cover image must be smaller than 5 MB.");
        return;
      }
    }

    try {
      setSubmitting(true);
      setMessage("Uploading your audio file...");

      // Step 1: Upload audio
      const audioUrl = await uploadAudio(audioFile);

      // Step 2: Upload cover artwork if selected
      let coverImage: string | null = null;

      if (coverFile) {
        setMessage("Uploading cover artwork...");
        coverImage = await uploadCover(coverFile);
      }

      // Step 3: Submit song details to backend
      setMessage("Submitting your track for review...");

      const response = await apiRequest<{
        id: number;
        status: string;
     }>("/songs", {
        method: "POST",
       body: JSON.stringify({
  title: title.trim(),
  artistName: artist.trim(),
  description: description.trim(),
  lyrics: lyrics.trim(),
  youtubeVideoId: selectedYouTube?.externalId ?? null,
  audioUrl,
  coverImage,
  genreId: Number(genreId),
}),
      });

      setTitle("");
      setArtist("");
      setDescription("");
      setLyrics("");
      setSelectedYouTube(null);
      setYoutubeResults([]);
      setAudioFile(null);
      setCoverFile(null);

      setMessage(
        `Your song was submitted successfully! Submission ID: ${response.data.id}. Status: ${response.data.status}.`,
      );

      const audioInput = document.getElementById(
        "artist-audio-file",
      ) as HTMLInputElement | null;

      const coverInput = document.getElementById(
        "artist-cover-file",
      ) as HTMLInputElement | null;

      if (audioInput) audioInput.value = "";
      if (coverInput) coverInput.value = "";
      await loadSubmissions();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Submission failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="artist-studio-page">
      <header className="creator-hero">
        <span className="creator-eyebrow">MINLIGHT FOR ARTISTS</span>
        <h1>
          Your music deserves
          <br />
          <em>to be heard.</em>
        </h1>
        <p>Prepare a release, add your track details and send it for review.</p>
        <div className="creator-orb" aria-hidden="true">
          <span>♫</span>
        </div>
      </header>
      <section className="submission-history">
        <div className="submission-history-heading">
          <div>
            <span>YOUR RELEASES</span>
            <h2>Submission History</h2>
          </div>

          <button
            type="button"
            onClick={() => void loadSubmissions()}
            disabled={loadingSubmissions}
          >
            {loadingSubmissions ? "Loading..." : "Refresh"}
          </button>
        </div>

        {historyError && <p role="alert">{historyError}</p>}

        {loadingSubmissions ? (
          <p>Loading your submissions...</p>
        ) : submissions.length === 0 ? (
          <p>You haven't submitted any songs yet.</p>
        ) : (
          <div className="submission-list">
            {submissions.map((song) => (
              <article className="submission-card" key={song.id}>
                <div className="submission-song-info">
  <h3>{song.title}</h3>
  <p>{song.artistName}</p>
  <small>{song.genreName || "Genre unavailable"}</small>

  {song.description && (
    <p className="submission-description">
      {song.description}
    </p>
  )}
</div>

               <span
  className={`submission-status ${song.status.toLowerCase()}`}
>
  {song.status}
</span>


<button
  type="button"
  onClick={() => void handleDelete(song.id)}
  disabled={deletingSongId === song.id}
>
  {deletingSongId === song.id ? "Deleting..." : "Delete"}
</button>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="creator-layout">
        <form className="creator-form" onSubmit={handleSubmit}>
          <div className="creator-form-heading">
            <div>
              <span>NEW RELEASE</span>
              <h2>Submit a track</h2>
            </div>
            <span className="creator-step">01 / 01</span>
          </div>

          <label htmlFor="artist-track-title">Track title</label>
          <input
            id="artist-track-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Midnight City Lights"
            required
            maxLength={150}
          />

          <label htmlFor="artist-display-name">Artist name</label>
          <input
            id="artist-display-name"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Your artist or band name"
            required
            maxLength={150}
          />

          <label htmlFor="artist-genre">Genre</label>
          <select
            id="artist-genre"
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            required
            disabled={loadingGenres || genres.length === 0}
          >
            {loadingGenres && <option value="">Loading genres...</option>}

            {!loadingGenres && genres.length === 0 && (
              <option value="">No genres available</option>
            )}

            {genres.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <label htmlFor="artist-description">About this track</label>
          <textarea
            id="artist-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell listeners and reviewers about your track..."
            rows={4}
            maxLength={500}
          />

          <label htmlFor="artist-lyrics">Song lyrics (optional)</label>
          <textarea
            id="artist-lyrics"
            value={lyrics}
            onChange={(e) => setLyrics(e.target.value)}
            placeholder="Paste or write the lyrics for your song..."
            rows={7}
            maxLength={100000}
          />
          <small className="creator-hint">
            You can edit these lyrics later from the expanded music player.
          </small>

          <div className="artist-youtube-attach">
            <label>YouTube video attachment (optional)</label>
            <p>Search for an embeddable official or licensed video to attach to this release.</p>
            <button
              type="button"
              onClick={() => void handleYouTubeSearch()}
              disabled={youtubeLoading}
            >
              {youtubeLoading ? "Searching YouTube..." : "Search YouTube"}
            </button>
            {selectedYouTube && (
              <div className="artist-youtube-selected">
                <img src={selectedYouTube.coverImage} alt="" />
                <span>{selectedYouTube.title}</span>
                <button type="button" onClick={() => setSelectedYouTube(null)}>Remove</button>
              </div>
            )}
            {youtubeError && <small role="status">{youtubeError}</small>}
            {youtubeResults.length > 0 && (
              <div className="artist-youtube-results">
                {youtubeResults.map((video) => (
                  <button
                    type="button"
                    key={video.externalId}
                    onClick={() => {
                      setSelectedYouTube(video);
                      setYoutubeError("");
                    }}
                  >
                    <img src={video.coverImage} alt="" />
                    <span>{video.title}<small>{video.artistName}</small></span>
                    <strong>{selectedYouTube?.externalId === video.externalId ? "Selected" : "Attach"}</strong>
                  </button>
                ))}
              </div>
            )}
          </div>

          <label htmlFor="artist-audio-file">Audio file</label>
          <input
            id="artist-audio-file"
            className="artist-file-input"
            type="file"
            accept=".mp3,.wav,.m4a,.aac,audio/*"
            onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
            required
          />

          <small className="creator-hint">
            MP3, WAV, M4A or AAC · maximum 25 MB
          </small>

          {audioFile && (
            <div className="selected-audio">
              ♫ <span>{audioFile.name}</span>
              <small>{(audioFile.size / (1024 * 1024)).toFixed(1)} MB</small>
            </div>
          )}

          <label htmlFor="artist-cover-file">Cover artwork (optional)</label>
          <input
            id="artist-cover-file"
            className="artist-file-input"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
          />

          <small className="creator-hint">
            JPG, PNG or WEBP · maximum 5 MB
          </small>

          {coverFile && (
            <div className="selected-audio">
              ✦ <span>{coverFile.name}</span>
              <small>{(coverFile.size / (1024 * 1024)).toFixed(1)} MB</small>
            </div>
          )}

          {message && (
            <p className="creator-feedback" role="status">
              {message}
            </p>
          )}

          <button
            className="creator-submit"
            type="submit"
            disabled={submitting || loadingGenres || genres.length === 0}
          >
            {submitting ? "Submitting..." : "Submit for review"}
            <span>↗</span>
          </button>
        </form>

        <aside className="creator-guidelines">
          <span className="guideline-icon">✦</span>
          <h3>Before you submit</h3>
          <ul>
            <li>
              Only submit music you created or have permission to distribute.
            </li>
            <li>Use accurate artist, title and genre information.</li>
            <li>
              Every submission must pass a review before it can appear in the
              music library.
            </li>
            <li>Keep your original audio master and artwork ready.</li>
          </ul>

          <div className="creator-review-note">
            <strong>Review status</strong>
            <p>
              Your audio and artwork are uploaded to the backend. Your track is
              submitted to the admin review queue and remains pending until
              reviewed.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default ArtistStudio;
