import { useEffect, useState } from "react";
import { getFeedback, type FeedbackItem } from "../../Services/feedbackService";

function AdminFeedbackInbox() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void getFeedback().then((data) => { if (active) setItems(data); })
      .catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : "Unable to load feedback."); });
    return () => { active = false; };
  }, []);
  return (
    <section className="admin-review-card">
      <div className="admin-review-header"><div><h2>Private listener messages</h2><p>Relationship answers and app comments sent to you.</p></div><span className="admin-preview-pill">ADMIN ONLY</span></div>
      {error && <p role="alert">{error}</p>}
      {!items.length && !error ? <div className="admin-empty"><h3>No messages yet</h3><p>Listener messages will appear here.</p></div> : (
        <div className="admin-submission-list">
          {items.map((item) => (
            <article className="admin-submission" key={item.id}>
              <div><h3>{item.userName} <small>(User #{item.userId} · {item.userEmail})</small></h3><p><strong>Relationship:</strong> {item.relationshipToYuvaraj}</p><p>{item.comment}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
export default AdminFeedbackInbox;
