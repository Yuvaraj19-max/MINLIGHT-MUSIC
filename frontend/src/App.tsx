import "./styles/responsive.css";
import { useEffect, useState } from "react";

import ArtistStudio from "./pages/ArtistStudio/ArtistStudio";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import Help from "./pages/Help/Help";
import Settings from "./pages/Settings/Settings";
import Profile from "./pages/Profile/Profile";
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";
import MusicPlayer from "./components/music/MusicPlayer";
import AddToPlaylistModal from "./components/music/AddToPlaylistModal";

import YouTubePlayer from "./components/music/YouTubePlayer";
import { getMyProfile, updateMyProfile } from "./Services/profileService";
import Home from "./pages/Home/Home";
import Search from "./pages/Search/Search";
import YouTubeMusic from "./pages/YouTubeMusic/YouTubeMusic";
import LikedSongs from "./pages/Library/LikedSongs";
import RecentlyPlayed from "./pages/Library/RecentlyPlayed";
import Recommendations from "./pages/Recommendations/Recommendations";
import Library from "./pages/Library/Library";
import Playlists from "./pages/Playlists/Playlists";

import Genres from "./pages/Genres/Genres";
import Albums from "./pages/Albums/Albums";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";

import { getAudiusTrack } from "./Services/api";
import { deletePlaylist } from "./Services/playlistService";
import { updatePlaylist } from "./Services/playlistService";
import { trendingSongs } from "./data/songs";
import type { Song } from "./data/songs";
import type { Playlist } from "./types/playlist";
import { login, register, logout, getToken } from "./Services/authService";
import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from "./Services/favoriteService";
import {
  addSongToPlaylist,
  createPlaylist,
  getPlaylists,
  removeSongFromPlaylist,
} from "./Services/playlistService";

import {
  recordPlayback,
  getRecentlyPlayed,
} from "./Services/recentlyPlayedService";

import type { Playlist as BackendPlaylist } from "./Services/playlistService";

type PlayerSong = Song & {
  source?: "AUDIUS";
};

type RepeatMode = "off" | "all" | "one";

type Page =
  | "home"
  | "search"
  | "youtube"
  | "albums"
  | "library"
  | "favourites"
  | "recent"
  | "playlists"
  | "profile"
  | "settings"
  | "help"
  | "artist"
  | "admin"
  | "genres"
  | "recommendations";

type AuthPage = "login" | "register" | null;

interface UserProfile {
  name: string;
  email: string;
}

const defaultProfile: UserProfile = { name: "Guest", email: "" };
const readProfile = (): UserProfile =>
  readStorage("minlightProfile", defaultProfile);
const readSession = (): boolean => Boolean(getToken());
const readAutoplay = (): boolean => {
  const settings = readStorage<{ autoplay?: boolean }>("minlightSettings", {});
  return settings.autoplay ?? true;
};


const readStorage = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
};
const getAuthPageFromPath = (): AuthPage => {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  if (path === "/login") return "login";
  if (path === "/register") return "register";

  return null;
};

// Visitors without a JWT must authenticate before entering the music app.
// A token is stored in this browser's localStorage, not shared across devices.
const getInitialAuthPage = (): AuthPage => {
  const requestedAuthPage = getAuthPageFromPath();

  if (requestedAuthPage) return requestedAuthPage;
  return getToken() ? null : "login";
};

function App() {
  const [activePage, setActivePage] = useState<Page>("home");
  const [authPage, setAuthPage] = useState<AuthPage>(getInitialAuthPage);
  const [profile, setProfile] = useState<UserProfile>(readProfile);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(readSession);
  const [isAdmin, setIsAdmin] = useState(false);
  const [autoplay, setAutoplay] = useState<boolean>(readAutoplay);

  const [searchQuery, setSearchQuery] = useState("");
  const [playRequest, setPlayRequest] = useState(0);
  const [selectedSong, setSelectedSong] = useState<PlayerSong | null>(
    trendingSongs[0] ?? null,
  );

  const [currentPlaylist, setCurrentPlaylist] = useState<Song[]>(trendingSongs);
  const [youtubeSong, setYoutubeSong] = useState<{
    externalId: string;
    title: string;
    artistName: string;
    coverImage: string;
    embedUrl: string;
    source: "YOUTUBE";
  } | null>(null);

  const [favoriteSongs, setFavoriteSongs] = useState<Song[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    const loadProfile = async () => {
      try {
        const response = await getMyProfile();

        if (cancelled) return;

        const backendProfile = response.data;

        const updatedProfile: UserProfile = {
          name: backendProfile.name ?? "",
          email: backendProfile.email ?? "",
        };

        setProfile(updatedProfile);
        setIsAdmin(
          backendProfile.roles?.some((role: string) =>
            ["ADMIN", "ROLE_ADMIN"].includes(role.toUpperCase()),
          ) ?? false,
        );
        localStorage.setItem("minlightProfile", JSON.stringify(updatedProfile));
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load profile:", error);
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    let cancelled = false;

    if (!isAuthenticated) {
  const timeoutId = window.setTimeout(() => {
    if (!cancelled) {
      setRecentlyPlayed([]);
    }
  }, 0);

  return () => {
    cancelled = true;
    window.clearTimeout(timeoutId);
  };
}

    const loadRecentlyPlayed = async () => {
      try {
        const history = await getRecentlyPlayed();

        if (cancelled) return;

        const mappedSongs: Song[] = history.map((item) => ({
          id: item.songId,
          title: item.title,
          artist: item.artistName,
          image: item.coverImage ?? "",
          audioUrl: item.audioUrl,
        }));

        setRecentlyPlayed(mappedSongs);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load recently played:", error);
        }
      }
    };

    loadRecentlyPlayed();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handlePlaybackStarted = async () => {
    if (!isAuthenticated || !selectedSong || selectedSong.source === "AUDIUS") {
      return;
    }

    try {
      const historyItem = await recordPlayback(selectedSong.id);

      const mappedSong: Song = {
        id: historyItem.songId,
        title: historyItem.title,
        artist: historyItem.artistName,
        image: historyItem.coverImage ?? "",
        audioUrl: historyItem.audioUrl,
      };

      setRecentlyPlayed((previous) =>
        [
          mappedSong,
          ...previous.filter((song) => song.id !== mappedSong.id),
        ].slice(0, 20),
      );
    } catch (error) {
      console.error("Failed to record playback:", error);
    }
  };

  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  const [songToAdd, setSongToAdd] = useState<Song | null>(null);

  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");

  useEffect(() => {
    const savedTheme = readStorage<{ theme?: string }>("minlightSettings", {});
    document.documentElement.setAttribute(
      "data-theme",
      savedTheme.theme === "light" ? "light" : "dark",
    );
    const handleSettingsUpdate = (event: Event) => {
      const detail = (
        event as CustomEvent<{ theme?: string; autoplay?: boolean }>
      ).detail;
      if (detail.theme)
        document.documentElement.setAttribute("data-theme", detail.theme);
      if (typeof detail.autoplay === "boolean") setAutoplay(detail.autoplay);
    };
    const handleProfileUpdate = (event: Event) => {
      const detail = (event as CustomEvent<UserProfile>).detail;
      if (detail?.name)
        setProfile({ name: detail.name, email: detail.email ?? "" });
    };
    window.addEventListener("minlight-settings-update", handleSettingsUpdate);
    window.addEventListener("minlight-profile-update", handleProfileUpdate);
    return () => {
      window.removeEventListener(
        "minlight-settings-update",
        handleSettingsUpdate,
      );
      window.removeEventListener(
        "minlight-profile-update",
        handleProfileUpdate,
      );
    };
  }, []);

  // Save application data
  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;
    const loadFavorites = async () => {
      try {
        const favorites = await getFavorites();

        if (!cancelled) {
          const mappedSongs: Song[] = favorites.map((favorite) => ({
            id: favorite.songId,
            title: favorite.title,
            artist: favorite.artistName,
            image: favorite.coverImage || "",
            audioUrl: favorite.audioUrl,
          }));

          setFavoriteSongs(mappedSongs);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load favourites:", error);
        }
      }
    };

    loadFavorites();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);
  useEffect(() => {
  const handlePopState = () => {
    setAuthPage(getAuthPageFromPath());
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);

  // Load playlists from backend
  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    const loadPlaylists = async () => {
      try {
        const backendPlaylists: BackendPlaylist[] = await getPlaylists();

        if (cancelled) return;

        const mappedPlaylists: Playlist[] = backendPlaylists.map(
          (playlist) => ({
            id: playlist.id,
            name: playlist.name,
            description: playlist.description ?? "",
            coverImage: playlist.coverImage,
            createdAt: playlist.createdAt,
            updatedAt: playlist.updatedAt,
            songCount: playlist.songCount,
            songs: playlist.songs.map((song) => ({
              id: song.id,
              title: song.title,
              artist: song.artistName,
              image: song.coverImage ?? "",
              audioUrl: song.audioUrl,
            })),
          }),
        );

        setPlaylists(mappedPlaylists);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load playlists:", error);
        }
      }
    };

    loadPlaylists();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // Music playback
  const handlePlay = (song: Song, songs: Song[]) => {
    setSelectedSong(song);
    setCurrentPlaylist(songs);
    setPlayRequest((previous) => previous + 1);
  };

  const handlePlayYouTube = (song: {
    externalId: string;
    title: string;
    artistName: string;
    coverImage: string;
    embedUrl: string;
    source: "YOUTUBE";
  }) => {
    setYoutubeSong(song);
    setSelectedSong(null);
  };

  const handlePlayAudius = async () => {
    try {
      const track = await getAudiusTrack("1031544");

      const audiusSong: PlayerSong = {
        id: -1031544,
        title: track.title,
        artist: track.artistName,
        image: track.coverImage,
        audioUrl: track.audioUrl,
        source: "AUDIUS",
      };

      setSelectedSong(audiusSong);
      setCurrentPlaylist([audiusSong]);
      setPlayRequest((previous) => previous + 1);
    } catch (error) {
      console.error("Audius playback failed:", error);
      window.alert(
        error instanceof Error ? error.message : "Unable to play Audius track.",
      );
    }
  };

  const handleNext = () => {
    if (currentPlaylist.length === 0 || !selectedSong) return;

    const currentIndex = currentPlaylist.findIndex(
      (song) => song.id === selectedSong.id,
    );

    let nextIndex: number;

    if (shuffle && currentPlaylist.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * currentPlaylist.length);
      } while (nextIndex === currentIndex);
    } else if (currentIndex < currentPlaylist.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeatMode === "all" || autoplay) {
      nextIndex = 0;
    } else {
      return;
    }

    handlePlay(currentPlaylist[nextIndex], currentPlaylist);
  };

  const handlePrevious = () => {
    if (currentPlaylist.length === 0 || !selectedSong) return;

    const currentIndex = currentPlaylist.findIndex(
      (song) => song.id === selectedSong.id,
    );

    let previousIndex: number;

    if (currentIndex > 0) {
      previousIndex = currentIndex - 1;
    } else if (repeatMode === "all") {
      previousIndex = currentPlaylist.length - 1;
    } else {
      return;
    }

    handlePlay(currentPlaylist[previousIndex], currentPlaylist);
  };

  const toggleShuffle = () => {
    setShuffle((previous) => !previous);
  };

  const cycleRepeatMode = () => {
    setRepeatMode((previous) => {
      if (previous === "off") return "all";
      if (previous === "all") return "one";
      return "off";
    });
  };

  // Favourites
  const toggleLike = async (songId: number) => {
    const alreadyLiked = favoriteSongs.some((song) => song.id === songId);

    try {
      if (alreadyLiked) {
        await removeFavorite(songId);
      } else {
        await addFavorite(songId);
      }

      const favorites = await getFavorites();

      const mappedSongs: Song[] = favorites.map((favorite) => ({
        id: favorite.songId,
        title: favorite.title,
        artist: favorite.artistName,
        image: favorite.coverImage || "",
        audioUrl: favorite.audioUrl,
      }));

      setFavoriteSongs(mappedSongs);
    } catch (error) {
      console.error("Favourite update failed:", error);
      window.alert(
        error instanceof Error ? error.message : "Unable to update favourites.",
      );
    }
  };

  // Playlist management
  const handleCreatePlaylist = async (name: string, description: string) => {
    try {
      const createdPlaylist = await createPlaylist({
        name,
        description,
      });

      const newPlaylist: Playlist = {
        id: createdPlaylist.id,
        name: createdPlaylist.name,
        description: createdPlaylist.description ?? "",
        coverImage: createdPlaylist.coverImage,
        createdAt: createdPlaylist.createdAt,
        updatedAt: createdPlaylist.updatedAt,
        songCount: createdPlaylist.songCount,
        songs: (createdPlaylist.songs ?? []).map((song) => ({
          id: song.id,
          title: song.title,
          artist: song.artistName,
          image: song.coverImage ?? "",
          audioUrl: song.audioUrl,
        })),
      };

      setPlaylists((previous) => [...previous, newPlaylist]);
    } catch (error) {
      console.error("Failed to create playlist:", error);
      alert(
        error instanceof Error ? error.message : "Unable to create playlist.",
      );
    }
  };

  const handleAddToPlaylist = (song: Song) => {
    setSongToAdd(song);
  };

  const handleSelectPlaylist = async (playlistId: number) => {
    if (!songToAdd) return;

    const targetPlaylist = playlists.find(
      (playlist) => playlist.id === playlistId,
    );

    if (!targetPlaylist) return;

    if (targetPlaylist.songs.some((song) => song.id === songToAdd.id)) {
      window.alert("This song is already in that playlist.");
      setSongToAdd(null);
      return;
    }

    try {
      const updatedPlaylist = await addSongToPlaylist(playlistId, songToAdd.id);

      const mappedPlaylist: Playlist = {
        id: updatedPlaylist.id,
        name: updatedPlaylist.name,
        description: updatedPlaylist.description ?? "",
        coverImage: updatedPlaylist.coverImage,
        createdAt: updatedPlaylist.createdAt,
        updatedAt: updatedPlaylist.updatedAt,
        songCount: updatedPlaylist.songCount,
        songs: (updatedPlaylist.songs ?? []).map(
          (song: BackendPlaylist["songs"][number]) => ({
            id: song.id,
            title: song.title,
            artist: song.artistName,
            image: song.coverImage ?? "",
            audioUrl: song.audioUrl,
          }),
        ),
      };

      setPlaylists((previous) =>
        previous.map((playlist) =>
          playlist.id === playlistId ? mappedPlaylist : playlist,
        ),
      );

      setSongToAdd(null);
      window.alert("Song added to playlist!");
    } catch (error) {
      console.error("Failed to add song to playlist:", error);
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to add song to playlist.",
      );
    }
  };

  const handleRemoveSong = async (playlistId: number, songId: number) => {
    try {
      const updatedPlaylist = await removeSongFromPlaylist(playlistId, songId);

      const mappedPlaylist: Playlist = {
        id: updatedPlaylist.id,
        name: updatedPlaylist.name,
        description: updatedPlaylist.description ?? "",
        coverImage: updatedPlaylist.coverImage,
        createdAt: updatedPlaylist.createdAt,
        updatedAt: updatedPlaylist.updatedAt,
        songCount: updatedPlaylist.songCount,
        songs: (updatedPlaylist.songs ?? []).map((song) => ({
          id: song.id,
          title: song.title,
          artist: song.artistName,
          image: song.coverImage ?? "",
          audioUrl: song.audioUrl,
        })),
      };

      setPlaylists((previous) =>
        previous.map((playlist) =>
          playlist.id === playlistId ? mappedPlaylist : playlist,
        ),
      );

      setCurrentPlaylist((previous) =>
        previous.filter((song) => song.id !== songId),
      );
    } catch (error) {
      console.error("Failed to remove song:", error);
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to remove song from playlist.",
      );
    }
  };

  const handleRenamePlaylist = async (playlistId: number, name: string) => {
    try {
      const existingPlaylist = playlists.find(
        (playlist) => playlist.id === playlistId,
      );

      if (!existingPlaylist) return;

      const updatedPlaylist = await updatePlaylist(playlistId, {
        name,
        description: existingPlaylist.description ?? "",
        coverImage: existingPlaylist.coverImage ?? undefined,
      });

      setPlaylists((previous) =>
        previous.map((playlist) =>
          playlist.id === playlistId
            ? {
                ...playlist,
                name: updatedPlaylist.name,
                description: updatedPlaylist.description ?? "",
                coverImage: updatedPlaylist.coverImage,
                updatedAt: updatedPlaylist.updatedAt,
                songCount: updatedPlaylist.songCount,
                songs: (updatedPlaylist.songs ?? []).map((song) => ({
                  id: song.id,
                  title: song.title,
                  artist: song.artistName,
                  image: song.coverImage ?? "",
                  audioUrl: song.audioUrl,
                })),
              }
            : playlist,
        ),
      );
    } catch (error) {
      console.error("Failed to rename playlist:", error);
      window.alert(
        error instanceof Error ? error.message : "Unable to rename playlist.",
      );
    }
  };

  const handleDeletePlaylist = async (playlistId: number) => {
    try {
      await deletePlaylist(playlistId);

      setPlaylists((previous) =>
        previous.filter((playlist) => playlist.id !== playlistId),
      );

      setCurrentPlaylist((previous) => {
        const deletedPlaylist = playlists.find(
          (playlist) => playlist.id === playlistId,
        );

        if (!deletedPlaylist) return previous;

        const deletedSongIds = new Set(
          deletedPlaylist.songs.map((song) => song.id),
        );

        return previous.filter((song) => !deletedSongIds.has(song.id));
      });
    } catch (error) {
      console.error("Failed to delete playlist:", error);
      window.alert(
        error instanceof Error ? error.message : "Unable to delete playlist.",
      );
    }
  };
  const navigateToPath = (path: string) => {
  if (window.location.pathname !== path) {
    window.history.pushState({}, "", path);
  }

  setAuthPage(
    path === "/login"
      ? "login"
      : path === "/register"
        ? "register"
        : null,
  );
};

  // Navigation
  const handleLogin = async (email: string, password: string) => {
    const user = await login({ email, password });

    const nextProfile = {
      name: user.name,
      email: user.email,
    };

    setProfile(nextProfile);
    localStorage.setItem("minlightProfile", JSON.stringify(nextProfile));

    setIsAuthenticated(true);
    navigateToPath("/");
  setActivePage("home");
  };


  const handleRegister = async (
    name: string,
    email: string,
    password: string,
  ) => {
    const user = await register({ name, email, password });

    const nextProfile = {
      name: user.name,
      email: user.email,
    };

    setProfile(nextProfile);
    localStorage.setItem("minlightProfile", JSON.stringify(nextProfile));

    // Registration does not return a JWT, so ask the user to log in.
    navigateToPath("/login");
  };

  const handleLogout = () => {
    logout();

    // Clear account-specific data so it cannot remain visible to the next user.
    setIsAuthenticated(false);
    setIsAdmin(false);
    setProfile(defaultProfile);
    setFavoriteSongs([]);
    setRecentlyPlayed([]);
    setPlaylists([]);
    setSelectedSong(null);
    setCurrentPlaylist([]);
    setYoutubeSong(null);
    setSongToAdd(null);
   navigateToPath("/login");
setActivePage("home");

    localStorage.removeItem("minlightProfile");
  };

  const handleNavigate = (page: string) => {
    if (page === "logout") {
      handleLogout();
      return;
    }
   if (page === "login" || page === "register") {
  navigateToPath(`/${page}`);
  setSongToAdd(null);
  return;
}

    const validPages: Page[] = [
      "home",
      "search",
      "youtube",
      "library",
      "favourites",
      "recent",
      "playlists",
      "profile",
      "settings",
      "help",
      "artist",
      "admin",
      "albums",
      "genres",
      "recommendations",
    ];

    if (validPages.includes(page as Page)) {
      navigateToPath("/");
setActivePage(page as Page);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    navigateToPath("/");
    setActivePage("search");
  };

  const handleProfileUpdate = async (nextProfile: UserProfile) => {
    try {
      const response = await updateMyProfile({
        name: nextProfile.name.trim(),
      });

      const updatedProfile: UserProfile = {
        name: response.data.name,
        email: response.data.email,
      };

      setProfile(updatedProfile);

      localStorage.setItem("minlightProfile", JSON.stringify(updatedProfile));

      window.dispatchEvent(
        new CustomEvent("minlight-profile-update", {
          detail: updatedProfile,
        }),
      );

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update failed:", error);

      alert(
        error instanceof Error ? error.message : "Unable to update profile.",
      );
    }
  };

  // Show authentication page as active in the sidebar.
  const sidebarActivePage = authPage ?? activePage;

  // Standalone authentication pages — no Sidebar, Navbar or MusicPlayer.
  if (authPage === "login") {
    return (
      <div className="auth-standalone">
        <Login onNavigate={handleNavigate} onLogin={handleLogin} />
      </div>
    );
  }

  if (authPage === "register") {
    return (
      <div className="auth-standalone">
        <Register onNavigate={handleNavigate} onRegister={handleRegister} />
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar
        activePage={sidebarActivePage}
        onNavigate={handleNavigate}
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
      />

      <div className="app-main">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onNavigate={handleNavigate}
          profileName={profile.name}
          profileEmail={profile.email}
          isAuthenticated={isAuthenticated}
          onLogout={handleLogout}
        />

        <main className="main-content">


          {/* Main application pages */}
          {authPage === null && (
            <>
              {activePage === "home" && (
                <Home
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onToggleLike={toggleLike}
                  onPlay={handlePlay}
                  onPlayAudius={handlePlayAudius}
                  onAddToPlaylist={handleAddToPlaylist}
                  searchQuery={searchQuery}
                  displayName={profile.name}
                  onNavigate={handleNavigate}
                />
              )}

              {activePage === "search" && (
                <Search
                  searchQuery={searchQuery}
                  onPlay={handlePlay}
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onToggleLike={toggleLike}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              )}

              {activePage === "recommendations" && (
                <Recommendations
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onPlay={handlePlay}
                  onToggleLike={toggleLike}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              )}
              {activePage === "youtube" && (
                <YouTubeMusic onPlayYouTube={handlePlayYouTube} />
              )}

              {activePage === "favourites" && (
                <LikedSongs
                  songs={favoriteSongs}
                  onPlay={handlePlay}
                  onToggleLike={toggleLike}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              )}

              {activePage === "recent" && (
                <RecentlyPlayed
                  recentlyPlayed={recentlyPlayed}
                  onPlay={handlePlay}
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onToggleLike={toggleLike}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              )}

              {activePage === "playlists" && (
                <Playlists
                  playlists={playlists}
                  onCreatePlaylist={handleCreatePlaylist}
                  onPlay={handlePlay}
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onToggleLike={toggleLike}
                  onAddToPlaylist={handleAddToPlaylist}
                  onRemoveSong={handleRemoveSong}
                  onRenamePlaylist={handleRenamePlaylist}
                  onDeletePlaylist={handleDeletePlaylist}
                />
              )}

              {activePage === "library" && (
                <Library
                  recentlyPlayed={recentlyPlayed}
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  songs={trendingSongs}
                  playlists={playlists}
                  onPlay={handlePlay}
                  onNavigate={handleNavigate}
                />
              )}
              {activePage === "albums" && (
                <Albums
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onToggleLike={toggleLike}
                  onPlay={handlePlay}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              )}
              {activePage === "profile" && (
                <Profile
                  profile={profile}
                  onProfileUpdate={handleProfileUpdate}
                />
              )}
              {activePage === "genres" && (
                <Genres
                  likedSongs={favoriteSongs.map((song) => song.id)}
                  onToggleLike={toggleLike}
                  onPlay={handlePlay}
                  onAddToPlaylist={handleAddToPlaylist}
                />
              )}
              {activePage === "settings" && <Settings />}
              {activePage === "help" && <Help />}
              {activePage === "artist" && <ArtistStudio />}
              {activePage === "admin" && isAdmin && <AdminDashboard />}
            </>
          )}
        </main>
      </div>

      {/* Playlist modal only appears in the main application */}
      {authPage === null && songToAdd && (
        <AddToPlaylistModal
          playlists={playlists}
          songTitle={songToAdd.title}
          onSelectPlaylist={handleSelectPlaylist}
          onClose={() => setSongToAdd(null)}
        />
      )}

      {authPage === null && youtubeSong && (
        <YouTubePlayer
          videoId={youtubeSong.externalId}
          title={youtubeSong.title}
          onClose={() => setYoutubeSong(null)}
        />
      )}

      {/* Music player hidden on authentication pages */}
      {authPage === null && selectedSong && !youtubeSong && (
        <MusicPlayer
          title={selectedSong.title}
          artist={selectedSong.artist}
          image={selectedSong.image}
          audioUrl={selectedSong.audioUrl}
          onNext={handleNext}
          onPrevious={handlePrevious}
          shuffle={shuffle}
          repeatMode={repeatMode}
          onToggleShuffle={toggleShuffle}
          onCycleRepeat={cycleRepeatMode}
          autoplay={autoplay}
          playRequest={playRequest}
          onPlaybackStarted={handlePlaybackStarted}
          songId={selectedSong.id}
          youtubeVideoId={selectedSong.youtubeVideoId}
          onOpenYouTube={(videoId) => {
            setYoutubeSong({
              externalId: videoId,
              title: selectedSong.title,
              artistName: selectedSong.artist,
              coverImage: selectedSong.image,
              embedUrl: `https://www.youtube.com/embed/${videoId}`,
              source: "YOUTUBE",
            });
          }}
        />
      )}
    </div>
  );
}

export default App;
