
import { useEffect, useState } from "react";
import "./AdminDashboard.css";
import AdminAlbumManager from "./AdminAlbumManager";

import {
  getPendingSongs,
  approveSong,
  rejectSong,
} from "../../Services/adminService";

import type { Song } from "../../Services/songService";

function AdminDashboard() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState<Song | null>(null);

  const loadPendingSongs = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingSongs();
      setSongs(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pending songs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    void getPendingSongs()
      .then((data) => {
        if (active) {
          setSongs(data);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load pending songs."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (
    songId: number,
    status: "Approved" | "Rejected"
  ) => {
    try {
      setProcessingId(songId);
      setError("");
      setSuccess("");

      if (status === "Approved") {
        await approveSong(songId);
      } else {
        await rejectSong(songId);
      }

      setSongs((previous) =>
        previous.filter((song) => song.id !== songId)
      );

      setSelected(null);

      setSuccess(
        status === "Approved"
          ? "Song approved successfully."
          : "Song rejected successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update song status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="admin-page">

      {/* Dashboard Header */}
      <header className="admin-heading">
        <div>
          <span className="admin-eyebrow">CONTROL ROOM</span>
          <h1>Admin dashboard</h1>
          <p>
            Review creator submissions and manage the music catalogue workflow.
          </p>
        </div>

        <span className="admin-preview-pill">
          LIVE BACKEND
        </span>
      </header>

      {/* Dashboard Stats */}
      <div className="admin-stats">
        <article>
          <span>Pending submissions</span>
          <strong>{songs.length}</strong>
          <small>Awaiting a decision</small>
        </article>

        <article className="stat-pending">
          <span>Pending review</span>
          <strong>{songs.length}</strong>
          <small>Awaiting approval</small>
        </article>

        <article className="stat-approved">
          <span>Approval actions</span>
          <strong>Live</strong>
          <small>Saved to backend</small>
        </article>

        <article className="stat-rejected">
          <span>Review actions</span>
          <strong>Live</strong>
          <small>Saved to backend</small>
        </article>
      </div>

      {/* Album Management */}
      <AdminAlbumManager />

      {/* Pending Songs */}
      <div className="admin-review-card">

        <div className="admin-review-header">
          <div>
            <h2>Pending song submissions</h2>
            <p>
              Review tracks and update their approval status.
            </p>
          </div>

          <button
            className="review-open-btn"
            onClick={() => void loadPendingSongs()}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && <p role="alert">{error}</p>}
        {success && <p role="status">{success}</p>}

        {loading ? (
          <div className="admin-empty">
            <h3>Loading pending songs...</h3>
          </div>
        ) : songs.length === 0 ? (
          <div className="admin-empty">
            <span>♫</span>
            <h3>No pending submissions</h3>
            <p>All submitted songs have been reviewed.</p>
          </div>
        ) : (
          <div className="admin-submission-list">
            {songs.map((song) => (
              <article
                className="admin-submission"
                key={song.id}
              >
                <div className="submission-art">♫</div>

                <div className="submission-main">
                  <strong>{song.title}</strong>

                  <span>
                    {song.artistName} · {song.genreName}
                  </span>

                  <small>Song ID: {song.id}</small>
                </div>

                <span className="submission-status status-pending">
                  {song.status}
                </span>

                <button
                  className="review-open-btn"
                  onClick={() => setSelected(song)}
                >
                  Review
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selected && (
        <div
          className="review-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <section
            className="review-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-title"
          >
            <button
              className="review-close"
              onClick={() => setSelected(null)}
              aria-label="Close review"
            >
              ×
            </button>

            <span className="admin-eyebrow">
              SUBMISSION REVIEW
            </span>

            <h2 id="review-title">{selected.title}</h2>

            <p className="review-artist">
              {selected.artistName} · {selected.genreName}
            </p>

            {selected.coverImage && (
              <img
                src={selected.coverImage}
                alt={selected.title}
                style={{
                  width: "140px",
                  height: "140px",
                  objectFit: "cover",
                  borderRadius: "12px",
                }}
              />
            )}

            <div className="review-file">
              ♫ <span>{selected.audioUrl}</span>
            </div>

            <p>
              Duration: {selected.durationSeconds} seconds
            </p>

            <p>Genre: {selected.genreName}</p>

            <p>
              Album ID: {selected.albumId ?? "No album"}
            </p>

            <div className="review-actions">
              <button
                className="reject-btn"
                disabled={processingId === selected.id}
                onClick={() =>
                  void updateStatus(selected.id, "Rejected")
                }
              >
                {processingId === selected.id
                  ? "Processing..."
                  : "Reject"}
              </button>

              <button
                className="approve-btn"
                disabled={processingId === selected.id}
                onClick={() =>
                  void updateStatus(selected.id, "Approved")
                }
              >
                {processingId === selected.id
                  ? "Processing..."
                  : "Approve submission"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;
