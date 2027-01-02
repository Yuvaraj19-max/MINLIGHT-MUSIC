import { useState } from "react";
import { submitFeedback } from "../../Services/feedbackService";
import "./Feedback.css";

function Feedback() {
  const [relationship, setRelationship] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setError(""); setSuccess("");
    try {
      await submitFeedback(relationship, comment);
      setRelationship(""); setComment("");
      setSuccess("Thank you! Your response was sent privately to YUVARAJ.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send feedback.");
    } finally { setBusy(false); }
  };

  return (
    <main className="feedback-page">
      <p className="feedback-eyebrow">A NOTE TO THE CREATOR</p>
      <h1>Say hello to YUVARAJ</h1>
      <p className="feedback-intro">This little space is for your honest thoughts. Your answers are private and visible only to the app admin.</p>
      <form className="feedback-form" onSubmit={(event) => void send(event)}>
        <label htmlFor="relationship-to-yuvaraj">What is your relationship with YUVARAJ?</label>
        <input id="relationship-to-yuvaraj" required maxLength={120} value={relationship} onChange={(event) => setRelationship(event.target.value)} placeholder="Tell him who you are..." />
        <label htmlFor="minlight-feedback">How is MINLIGHT MUSIC? Share your comments.</label>
        <textarea id="minlight-feedback" required minLength={2} maxLength={2000} rows={6} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What do you like? What should be improved?" />
        {error && <p className="feedback-error" role="alert">{error}</p>}
        {success && <p className="feedback-success" role="status">{success}</p>}
        <button type="submit" disabled={busy}>{busy ? "Sending..." : "Send privately to YUVARAJ"}</button>
      </form>
    </main>
  );
}

export default Feedback;
