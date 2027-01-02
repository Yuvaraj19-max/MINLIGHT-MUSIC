
import { useState } from 'react';
import './Profile.css';

interface ProfileData {
  name: string;
  email: string;
}

interface ProfileProps {
  profile: ProfileData;
  onProfileUpdate: (profile: ProfileData) => void;
}

function Profile({ profile: savedProfile, onProfileUpdate }: ProfileProps) {
  const [profile, setProfile] = useState<ProfileData>(savedProfile);
  const [saved, setSaved] = useState(false);


  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));

    setSaved(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile.name.trim()) {
      alert('Please enter your name.');
      return;
    }

    onProfileUpdate(profile);
    setSaved(true);
  };

  return (
    <section className="profile-page">
      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-cover">
          <div className="profile-large-avatar">
            {profile.name.trim().charAt(0).toUpperCase() || 'Y'}
          </div>

          <div className="profile-identity">
            <h2>{profile.name || 'Your Name'}</h2>
            <span>Free Account</span>
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <h3>Personal Information</h3>
          <p className="profile-description">
            Update the details associated with your MINLIGHT MUSIC account.
          </p>

          <div className="profile-field">
            <label htmlFor="profile-name">Display Name</label>
            <input
              id="profile-name"
              name="name"
              type="text"
              placeholder="Enter your name"
              value={profile.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="profile-email">Email Address</label>
            <input
              id="profile-email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              value={profile.email}
              onChange={handleChange}
            />
          </div>

          <div className="profile-account-info">
            <div>
              <span>Current Plan</span>
              <strong>Free Account</strong>
            </div>
            <span className="free-plan-badge">FREE</span>
          </div>

          <div className="profile-form-actions">
            <button type="submit" className="save-profile-btn">
              Save Changes
            </button>

            {saved && (
              <span className="profile-save-message">
                Profile saved successfully!
              </span>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

export default Profile;
