import { changePassword } from "../../Services/passwordService";
import { useEffect, useState } from "react";
import "./Settings.css";

type EqualizerBand = {
  bass: number;
  lowMid: number;
  mid: number;
  highMid: number;
  treble: number;
};

interface SettingsData {
  theme: "dark" | "light";
  audioQuality: "low" | "normal" | "high";
  autoplay: boolean;
  crossfade: boolean;
  listeningActivity: boolean;
  publicProfile: boolean;
  equalizer: EqualizerBand;
}

const defaultSettings: SettingsData = {
  theme: "dark",
  audioQuality: "high",
  autoplay: true,
  crossfade: false,
  listeningActivity: true,
  publicProfile: true,
  equalizer: {
    bass: 0,
    lowMid: 0,
    mid: 0,
    highMid: 0,
    treble: 0,
  },
};

function getSavedSettings(): SettingsData {
  try {
    const saved = localStorage.getItem("minlightSettings");

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        ...defaultSettings,
        ...parsed,
        equalizer: {
          ...defaultSettings.equalizer,
          ...(parsed.equalizer || {}),
        },
      };
    }

    return defaultSettings;
  } catch {
    return defaultSettings;
  }
}

const equalizerPresets: Record<string, EqualizerBand> = {
  Flat: {
    bass: 0,
    lowMid: 0,
    mid: 0,
    highMid: 0,
    treble: 0,
  },
  "Bass Boost": {
    bass: 10,
    lowMid: 6,
    mid: 0,
    highMid: 1,
    treble: 3,
  },
  "Treble Boost": {
    bass: 0,
    lowMid: 0,
    mid: 2,
    highMid: 7,
    treble: 10,
  },
  Vocal: {
    bass: -2,
    lowMid: 1,
    mid: 7,
    highMid: 5,
    treble: 2,
  },
  Rock: {
    bass: 7,
    lowMid: 3,
    mid: -2,
    highMid: 4,
    treble: 7,
  },
};

function Settings() {
  const [settings, setSettings] = useState<SettingsData>(getSavedSettings);
  const [savedMessage, setSavedMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  // Update normal settings
  const updateSetting = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K],
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSavedMessage("");
  };

  // Update equalizer bands
  const updateEqualizer = (band: keyof EqualizerBand, value: number) => {
    setSettings((previous) => ({
      ...previous,
      equalizer: {
        ...previous.equalizer,
        [band]: value,
      },
    }));

    setSavedMessage("");
  };

  // Apply equalizer presets
  const applyEqualizerPreset = (preset: string) => {
    setSettings((previous) => ({
      ...previous,
      equalizer: { ...equalizerPresets[preset] },
    }));

    setSavedMessage("");
  };

  // Save settings
  const handleSave = () => {
    localStorage.setItem("minlightSettings", JSON.stringify(settings));

    window.dispatchEvent(
      new CustomEvent("minlight-equalizer-update", {
        detail: settings.equalizer,
      }),
    );
    window.dispatchEvent(
      new CustomEvent("minlight-settings-update", {
        detail: { theme: settings.theme, autoplay: settings.autoplay },
      }),
    );
    setSavedMessage("Settings saved successfully!");
  };

  const handleChangePassword = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 100) {
      setPasswordError("New password must be between 8 and 100 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from current password.",
      );
      return;
    }

    try {
      setIsChangingPassword(true);
      await changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password changed successfully!");
    } catch (error) {
      setPasswordError(
        error instanceof Error ? error.message : "Unable to change password.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Reset settings
  const handleReset = () => {
    const resetSettings = {
      ...defaultSettings,
      equalizer: { ...defaultSettings.equalizer },
    };

    setSettings(resetSettings);

    localStorage.setItem("minlightSettings", JSON.stringify(resetSettings));

    window.dispatchEvent(
      new CustomEvent("minlight-equalizer-update", {
        detail: resetSettings.equalizer,
      }),
    );
    window.dispatchEvent(
      new CustomEvent("minlight-settings-update", {
        detail: {
          theme: resetSettings.theme,
          autoplay: resetSettings.autoplay,
        },
      }),
    );
    setSavedMessage("Settings restored to default!");
  };

  return (
    <section className="settings-page">
      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Customize your MINLIGHT MUSIC experience.</p>
      </div>

      {/* APPEARANCE */}

      <div className="settings-card">
        <div className="settings-section-heading">
          <span className="settings-icon">◐</span>
          <div>
            <h2>Appearance</h2>
            <p>Choose how MINLIGHT MUSIC looks.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Theme</strong>
            <span>Select your preferred appearance.</span>
          </div>

          <select
            value={settings.theme}
            onChange={(event) =>
              updateSetting(
                "theme",
                event.target.value as SettingsData["theme"],
              )
            }
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
      </div>

      {/* AUDIO QUALITY */}

      <div className="settings-card">
        <div className="settings-section-heading">
          <span className="settings-icon">♫</span>
          <div>
            <h2>Audio Quality</h2>
            <p>Choose your preferred streaming quality.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Streaming Quality</strong>
            <span>
              Saved as your preferred quality; actual bitrate depends on the
              available audio file.
            </span>
          </div>

          <select
            value={settings.audioQuality}
            onChange={(event) =>
              updateSetting(
                "audioQuality",
                event.target.value as SettingsData["audioQuality"],
              )
            }
          >
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* PLAYBACK */}

      <div className="settings-card">
        <div className="settings-section-heading">
          <span className="settings-icon">▶</span>
          <div>
            <h2>Playback</h2>
            <p>Control how your music plays.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Autoplay</strong>
            <span>Automatically play another song when one ends.</span>
          </div>

          <input
            className="settings-toggle"
            type="checkbox"
            checked={settings.autoplay}
            onChange={(event) =>
              updateSetting("autoplay", event.target.checked)
            }
          />
        </div>

        <div className="settings-divider" />

        <div className="settings-option">
          <div>
            <strong>Crossfade</strong>
            <span>
              Crossfade preference saved; audio transition support will be added
              with the streaming service.
            </span>
          </div>

          <input
            className="settings-toggle"
            type="checkbox"
            checked={settings.crossfade}
            onChange={(event) =>
              updateSetting("crossfade", event.target.checked)
            }
          />
        </div>
      </div>

      {/* EQUALIZER */}

      <div className="settings-card equalizer-card">
        <div className="settings-section-heading">
          <span className="settings-icon">♫</span>
          <div>
            <h2>Equalizer</h2>
            <p>Customize the sound of your music.</p>
          </div>
        </div>

        <div className="equalizer-presets">
          {Object.keys(equalizerPresets).map((preset) => (
            <button
              key={preset}
              type="button"
              className="equalizer-preset-btn"
              onClick={() => applyEqualizerPreset(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="equalizer-bands">
          {(
            [
              ["bass", "Bass", "60 Hz"],
              ["lowMid", "Low Mid", "230 Hz"],
              ["mid", "Mid", "910 Hz"],
              ["highMid", "High Mid", "3.6 kHz"],
              ["treble", "Treble", "14 kHz"],
            ] as const
          ).map(([key, label, frequency]) => (
            <div className="equalizer-band" key={key}>
              <strong>{label}</strong>

              <span>{frequency}</span>

              <input
                type="range"
                min="-12"
                max="12"
                step="1"
                value={settings.equalizer[key]}
                onChange={(event) =>
                  updateEqualizer(key, Number(event.target.value))
                }
              />

              <span className="equalizer-value">
                {settings.equalizer[key] > 0 ? "+" : ""}
                {settings.equalizer[key]} dB
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="equalizer-reset-btn"
          onClick={() => applyEqualizerPreset("Flat")}
        >
          Reset Equalizer
        </button>
      </div>

      {/* PRIVACY */}

      <div className="settings-card">
        <div className="settings-section-heading">
          <span className="settings-icon">♙</span>
          <div>
            <h2>Privacy</h2>
            <p>Manage your listening and profile visibility.</p>
          </div>
        </div>

        <div className="settings-option">
          <div>
            <strong>Listening Activity</strong>
            <span>Allow others to see your listening activity.</span>
          </div>

          <input
            className="settings-toggle"
            type="checkbox"
            checked={settings.listeningActivity}
            onChange={(event) =>
              updateSetting("listeningActivity", event.target.checked)
            }
          />
        </div>

        <div className="settings-divider" />

        <div className="settings-option">
          <div>
            <strong>Public Profile</strong>
            <span>Allow others to view your profile.</span>
          </div>

          <input
            className="settings-toggle"
            type="checkbox"
            checked={settings.publicProfile}
            onChange={(event) =>
              updateSetting("publicProfile", event.target.checked)
            }
          />
        </div>
      </div>

      {/* CHANGE PASSWORD */}

<div className="settings-card">
  <div className="settings-section-heading">
    <span className="settings-icon">🔒</span>
    <div>
      <h2>Change Password</h2>
      <p>Keep your MINLIGHT MUSIC account secure.</p>
    </div>
  </div>

  <form onSubmit={handleChangePassword} className="password-form">
    <div className="password-field">
      <label htmlFor="currentPassword">Current Password</label>
      <input
        id="currentPassword"
        type="password"
        value={currentPassword}
        onChange={e => setCurrentPassword(e.target.value)}
        autoComplete="current-password"
        required
      />
    </div>

    <div className="password-field">
      <label htmlFor="newPassword">New Password</label>
      <input
        id="newPassword"
        type="password"
        value={newPassword}
        onChange={e => setNewPassword(e.target.value)}
        autoComplete="new-password"
        minLength={8}
        maxLength={100}
        required
      />
    </div>

    <div className="password-field">
      <label htmlFor="confirmPassword">Confirm New Password</label>
      <input
        id="confirmPassword"
        type="password"
        value={confirmPassword}
        onChange={e => setConfirmPassword(e.target.value)}
        autoComplete="new-password"
        required
      />
    </div>

    <button type="submit" disabled={isChangingPassword}>
      {isChangingPassword ? 'Changing Password...' : 'Update Password'}
    </button>

    {passwordMessage && (
      <p className="settings-save-message">{passwordMessage}</p>
    )}

    {passwordError && (
      <p role="alert" style={{ color: '#ef4444' }}>
        {passwordError}
      </p>
    )}
  </form>
</div>

      {/* SAVE AND RESET */}
      

      <div className="settings-actions">
        <button className="reset-settings-btn" onClick={handleReset}>
          Reset to Default
        </button>

        <button className="save-settings-btn" onClick={handleSave}>
          Save Settings
        </button>
      </div>

      {savedMessage && <p className="settings-save-message">{savedMessage}</p>}
    </section>
    
  );
}


export default Settings;
