import { useState } from 'react';
import './Help.css';

function Help() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const faqs = [
    {
      question: 'How do I play music?',
      answer: 'Go to the Home page and click the play button on any song.'
    },
    {
      question: 'How do I create a playlist?',
      answer: 'Open Playlists, click Create Playlist, enter a name, and save it.'
    },
    {
      question: 'How do I add songs to favourites?',
      answer: 'Click the heart icon on any music card to add a song to your favourites.'
    },
    {
      question: 'How do I change audio settings?',
      answer: 'Open Settings to change audio quality, playback preferences, and equalizer settings.'
    },
    {
      question: 'Can I upload my own music?',
      answer: 'Artist music uploads will be available in a future version of MINLIGHT MUSIC.'
    }
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      alert('Please fill in all fields.');
      return;
    }

    try {
      const existing = JSON.parse(localStorage.getItem('minlightSupportRequests') || '[]') as Array<Record<string, string>>;
      existing.push({
        id: String(Date.now()),
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
        status: 'Saved locally - awaiting backend support'
      });
      localStorage.setItem('minlightSupportRequests', JSON.stringify(existing));
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      alert('Unable to save your message in this browser. Please try again.');
    }
  };

  return (
    <div className="help-page">
      <div className="help-header">
        <span className="help-tag">SUPPORT CENTER</span>
        <h1>How can we help you?</h1>
        <p>Find answers to common questions or contact our support team.</p>
      </div>

      <section className="help-section">
        <h2>Frequently Asked Questions</h2>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div className="faq-item" key={index}>
              <button
                className="faq-question"
                onClick={() =>
                  setActiveFaq(activeFaq === index ? null : index)
                }
              >
                <span>{faq.question}</span>
                <span>{activeFaq === index ? '−' : '+'}</span>
              </button>

              {activeFaq === index && (
                <p className="faq-answer">{faq.answer}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="help-section contact-section">
        <h2>Contact Support</h2>
        <p>Have a question? Leave a message for the support workflow.</p>
        {submitted && <p className="support-success" role="status">Your message has been saved in this browser. It will be sent to the support team after backend integration.</p>}

        <form className="support-form" onSubmit={handleSubmit}>
          <label>Your Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Your Message</label>
          <textarea
            placeholder="Describe your issue..."
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          <button type="submit" className="support-submit">
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}

export default Help;