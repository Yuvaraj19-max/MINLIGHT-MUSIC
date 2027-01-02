import { useCallback, useEffect, useState } from "react";
import { createGenre, deleteGenre, getGenres, type Genre } from "../../Services/genreService";

function AdminGenreManager() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => setGenres(await getGenres()), []);

  useEffect(() => {
    let active = true;
    const loadGenres = async () => {
      try {
        const loadedGenres = await getGenres();
        if (active) setGenres(loadedGenres);
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load genres.");
      }
    };

    void loadGenres();
    return () => {
      active = false;
    };
  }, []);

  const addGenre = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      await createGenre(name);
      setName("");
      setMessage("Genre added. It is now visible to everyone.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add genre.");
    } finally { setBusy(false); }
  };

  const removeGenre = async (genre: Genre) => {
    if (!window.confirm(`Delete genre “${genre.name}”? Songs assigned to this genre may prevent deletion.`)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      await deleteGenre(genre.id);
      setMessage(`${genre.name} deleted.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete genre.");
    } finally { setBusy(false); }
  };

  return (
    <section className="admin-review-card admin-genre-manager">
      <div className="admin-review-header">
        <div><span className="album-section-eyebrow">CATALOGUE SETTINGS</span><h2>Manage genres</h2><p>Only admin can add or remove genres. Published genres are visible to every listener.</p></div>
        <span className="admin-preview-pill">ADMIN ONLY</span>
      </div>
      <form className="genre-admin-form" onSubmit={(event) => void addGenre(event)}>
        <label htmlFor="admin-new-genre">New genre name</label>
        <div className="genre-admin-controls">
          <input id="admin-new-genre" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Telugu Indie" />
          <button type="submit" disabled={busy || !name.trim()}>{busy ? "Saving..." : "Add genre"}</button>
        </div>
      </form>
      {error && <p className="album-form-error" role="alert">{error}</p>}
      {message && <p className="album-form-success" role="status">{message}</p>}
      <div className="genre-admin-list">
        {genres.length ? genres.map((genre) => (
          <div className="genre-admin-item" key={genre.id}>
            <span>{genre.name}</span>
            <button type="button" disabled={busy} onClick={() => void removeGenre(genre)}>Delete</button>
          </div>
        )) : <p>No genres created yet.</p>}
      </div>
    </section>
  );
}

export default AdminGenreManager;
