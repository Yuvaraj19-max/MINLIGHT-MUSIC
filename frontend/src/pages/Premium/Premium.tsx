
import { useState } from 'react';
import './Premium.css';

function Premium() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  const handleUpgrade = () => {
    alert('Premium subscriptions and payments will be available soon!');
  };

  return (
    <div className="premium-page">
      <div className="premium-hero">
        <span className="premium-tag">MINLIGHT PREMIUM</span>
        <h1>Music without limits.</h1>
        <p>Enjoy your music with a better listening experience.</p>
      </div>

      <div className="billing-toggle">
        <button
          className={billing === 'monthly' ? 'selected' : ''}
          onClick={() => setBilling('monthly')}
        >
          Monthly
        </button>
        <button
          className={billing === 'yearly' ? 'selected' : ''}
          onClick={() => setBilling('yearly')}
        >
          Yearly
          <span className="save-label">Save more</span>
        </button>
      </div>

      <div className="premium-plans">
        <div className="plan-card">
          <h2>Free</h2>
          <p className="plan-description">Enjoy music with basic features.</p>
          <div className="plan-price">₹0 <span>/ forever</span></div>

          <ul>
            <li>✓ Music streaming</li>
            <li>✓ Create playlists</li>
            <li>✓ Save favourite songs</li>
            <li>✓ Recently played history</li>
            <li>✓ Standard listening experience</li>
          </ul>

          <button className="current-plan" disabled>
            Current Plan
          </button>
        </div>

        <div className="plan-card premium-plan">
          <span className="popular-label">RECOMMENDED</span>
          <h2>Premium</h2>
          <p className="plan-description">Get more from your music.</p>

          <div className="plan-price">
            {billing === 'monthly' ? '₹9' : '₹99'}
            <span>{billing === 'monthly' ? '/ month' : '/ year'}</span>
          </div>

          <ul>
            <li>✓ Everything in Free</li>
            <li>✓ Ad-free listening (planned)</li>
            <li>✓ High-quality audio (planned)</li>
            <li>✓ Offline downloads (planned)</li>
            <li>✓ Exclusive premium features</li>
            <li>✓ Priority support</li>
          </ul>

          <button className="upgrade-button" onClick={handleUpgrade}>
            Upgrade to Premium
          </button>
        </div>
      </div>

      <p className="premium-note">
        Premium features, subscriptions and payments are not active yet.
        This page is a preview of the upcoming plans.
      </p>
    </div>
  );
}

export default Premium;
