import { useEffect, useState } from 'react';
import './Sidebar.css';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isAuthenticated?: boolean;
  isAdmin?: boolean;
}

const groups = [
  {
    title: 'DISCOVER',
    items: [
      { page: 'home', label: 'Home', icon: '⌂' },
      { page: 'recommendations', label: 'For You', icon: '✦' },
      { page: 'search', label: 'Explore', icon: '⌕' },
      { page: 'youtube', label: 'YouTube Music', icon: '▶' },
      { page: 'albums', label: 'Albums', icon: '▣' },
      { page: 'library', label: 'Your Library', icon: '▤' },
      { page: 'genres', label: 'Genres', icon: '♫' },
    ],
  },
  {
    title: 'YOUR MUSIC',
    items: [
      { page: 'favourites', label: 'Liked Songs', icon: '♡' },
      { page: 'recent', label: 'Recently Played', icon: '◷' },
      { page: 'playlists', label: 'Playlists', icon: '▧' },
    ],
  },
  {
    title: 'CREATOR & ADMIN',
    items: [
      { page: 'artist', label: 'Artist Studio', icon: '♫' },
      { page: 'admin', label: 'Admin Review', icon: '▣' },
    ],
  },
  {
    title: 'YOU',
    items: [
      { page: 'profile', label: 'My Profile', icon: '♙' },
      { page: 'settings', label: 'Settings', icon: '⚙' },
      { page: 'help', label: 'Help & Support', icon: '?' },
    ],
  },
];

function Sidebar({
  activePage,
  onNavigate,
  isAuthenticated = false,
  isAdmin = false,
}: SidebarProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const handleNavigate = (page: string) => {
    if (page !== activePage) onNavigate(page);
    setMobileExpanded(false);
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileExpanded(false);
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  return (
    <>
      <button
        type="button"
        className={`sidebar-mobile-toggle${mobileExpanded ? ' is-open' : ''}`}
        onClick={() => setMobileExpanded((value) => !value)}
        aria-label={mobileExpanded ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={mobileExpanded}
        aria-controls="main-sidebar"
      >
        {mobileExpanded ? '×' : '☰'}
      </button>

      {mobileExpanded && (
        <button
          type="button"
          className="sidebar-mobile-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileExpanded(false)}
        />
      )}

      <aside
        id="main-sidebar"
        className={`sidebar${mobileExpanded ? ' sidebar-mobile-expanded' : ''}`}
        aria-label="Main sidebar"
        aria-hidden={!mobileExpanded && typeof window !== 'undefined' && window.innerWidth <= 900}
      >
        <button
          type="button"
          className="sidebar-brand"
          onClick={() => handleNavigate('home')}
          aria-label="MINLIGHT MUSIC home"
        >
          <span className="brand-mark" aria-hidden="true">
            M<span>✦</span>
          </span>
          <span className="brand-copy">
            <strong>MINLIGHT</strong>
            <small>MUSIC</small>
          </span>
        </button>

        <div className="sidebar-scroll">
          {groups.map((group) => ({ ...group, items: group.items.filter((item) => (item.page !== 'admin' || isAdmin) && (item.page !== 'recommendations' || isAuthenticated)) })).map((group) => (
            <section className="sidebar-group" key={group.title}>
              <h4>{group.title}</h4>
              <nav aria-label={group.title}>
                {group.items.map((item) => {
                  const isActive = activePage === item.page;

                  return (
                    <button
                      type="button"
                      key={item.page}
                      className={`sidebar-link${isActive ? ' active' : ''}`}
                      onClick={() => handleNavigate(item.page)}
                      title={item.label}
                      aria-label={item.label}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="sidebar-link-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="sidebar-link-label">{item.label}</span>
                      {isActive && (
                        <span className="sidebar-active-dot" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </section>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-auth-link"
            onClick={() => handleNavigate(isAuthenticated ? 'logout' : 'login')}
            aria-label={isAuthenticated ? 'Sign out' : 'Sign in or register'}
          >
            <span aria-hidden="true">{isAuthenticated ? '↪' : '⇥'}</span>
            <span>{isAuthenticated ? 'Sign out' : 'Sign in / Register'}</span>
          </button>
          <div className="sidebar-version">
            MINLIGHT MUSIC <span aria-hidden="true">•</span> WEB PREVIEW
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
