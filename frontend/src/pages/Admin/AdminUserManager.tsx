import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../../Services/api";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  roles: string[];
}

function AdminUserManager() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const response = await apiRequest<AdminUser[]>("/users/admin/active");
    setUsers(response.data);
  }, []);

  useEffect(() => {
  const timeoutId = window.setTimeout(() => {
    void refresh().catch((err: unknown) =>
      setError(err instanceof Error ? err.message : "Unable to load users."),
    );
  }, 0);

  return () => window.clearTimeout(timeoutId);
}, [refresh]);

  const deactivateOthers = async () => {
    if (!window.confirm("Deactivate every other active account? Their records and listening data will be retained, and they will no longer be able to sign in.")) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await apiRequest<{ deactivatedCount: number; message: string }>("/users/admin/deactivate-others", { method: "POST" });
      setMessage(`${response.data.deactivatedCount} account(s) deactivated. Your admin account was kept active.`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to clean up accounts.");
    } finally { setBusy(false); }
  };

  return (
    <section className="admin-review-card">
      <div className="admin-review-header"><div><h2>Account access</h2><p>Keep your admin account active and deactivate old accounts before inviting your first listener.</p></div><span className="admin-preview-pill">ADMIN ONLY</span></div>
      <button className="review-open-btn" type="button" disabled={busy} onClick={() => void deactivateOthers()}>{busy ? "Working..." : "Deactivate all other accounts"}</button>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <div className="admin-submission-list">
        {users.map((user) => <article className="admin-submission" key={user.id}><div><h3>{user.name}</h3><p>{user.email}</p><small>{user.roles.join(", ")}</small></div></article>)}
        {!users.length && <p>No active accounts found.</p>}
      </div>
    </section>
  );
}
export default AdminUserManager;
