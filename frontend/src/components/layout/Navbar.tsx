import { useEffect, useRef, useState } from "react";
import "./Navbar.css";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigate: (page: string) => void;
  profileName: string;
  profileEmail: string;
  isAuthenticated: boolean;
  onLogout: () => void;
}

function Navbar({
  searchQuery,
  onSearchChange,
  onNavigate,
  profileName,
  profileEmail,
  isAuthenticated,
  onLogout,
}: NavbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const initial = profileName.trim().charAt(0).toUpperCase() || "M";

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      )
        setIsProfileOpen(false);
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const navigate = (page: string) => {
    setIsProfileOpen(false);
    onNavigate(page);
  };
  const handleLogout = () => {
    setIsProfileOpen(false);
    onLogout();
  };

  return (
    <header className="navbar">
      <button
        type="button"
        className="navbar-mobile-brand"
        onClick={() => navigate("home")}
        aria-label="Minlight Music home"
      >
        <span className="navbar-mobile-brand-mark" aria-hidden="true">M</span>
        <span>Minlight<span>Music</span></span>
      </button>

      <div className="navbar-search-wrap">
        <span className="navbar-search-mark">⌕</span>
        <input
          aria-label="Search songs and artists"
          type="search"
          placeholder="Search songs, artists, albums..."
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        <kbd>⌘ K</kbd>
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          className="navbar-mobile-search"
          aria-label="Open music search"
          onClick={() => navigate("search")}
        >
          ⌕
        </button>
        <button
          className="navbar-icon-btn"
          aria-label="Notifications"
          title="Notifications"
          onClick={() => window.alert("You are all caught up!")}
        >
          ♧
        </button>
        <div className="profile-wrapper" ref={profileRef}>
          <button
            className={`user-profile ${isProfileOpen ? "profile-active" : ""}`}
            onClick={() => setIsProfileOpen((previous) => !previous)}
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
          >
            <span className="user-avatar">{initial}</span>
            <span className="user-info">
              <strong>{profileName || "Music Lover"}</strong>
              <small>
                {isAuthenticated ? "Standard Account" : "Guest Account"}
              </small>
            </span>
            <span className="profile-chevron">{isProfileOpen ? "⌃" : "⌄"}</span>
          </button>
          {isProfileOpen && (
            <div className="profile-dropdown" role="menu">
              <div className="dropdown-user">
                <span className="user-avatar dropdown-avatar">{initial}</span>
                <span>
                  <strong>{profileName || "Music Lover"}</strong>
                  <small>
                    {profileEmail ||
                      (isAuthenticated ? "Signed in" : "Guest session")}
                  </small>
                </span>
              </div>
              <div className="dropdown-divider" />
              <button role="menuitem" onClick={() => navigate("profile")}>
                <span>♙</span> My Profile
              </button>
              <button role="menuitem" onClick={() => navigate("settings")}>
                <span>⚙</span> Settings
              </button>
              <button role="menuitem" onClick={() => navigate("help")}>
                <span>?</span> Help & Support
              </button>
              <div className="dropdown-divider" />
              {isAuthenticated ? (
                <button
                  role="menuitem"
                  className="logout-option"
                  onClick={handleLogout}
                >
                  <span>↪</span> Log Out
                </button>
              ) : (
                <button role="menuitem" onClick={() => navigate("login")}>
                  <span>⇥</span> Sign In
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
export default Navbar;
