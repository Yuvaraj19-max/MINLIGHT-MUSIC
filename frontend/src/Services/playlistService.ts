
import { apiRequest } from "./api";

export interface PlaylistRequest {
  name: string;
  description?: string;
  coverImage?: string;
}

export interface PlaylistSong {
  id: number;
  title: string;
  artistName: string;
  audioUrl: string;
  coverImage: string | null;
  durationSeconds: number | null;
  albumId: number | null;
  albumTitle: string | null;
  genreId: number | null;
  genreName: string | null;
  status: string;
}

export interface Playlist {
  id: number;
  name: string;
  description: string | null;
  coverImage: string | null;
  createdAt: string;
  updatedAt: string;
  songCount: number;
  songs: PlaylistSong[];
}

// Get all playlists belonging to the logged-in user
export async function getPlaylists(): Promise<Playlist[]> {
  const response = await apiRequest<Playlist[]>("/playlists");
  return response.data;
}
// Create a new playlist
export async function createPlaylist(
  request: PlaylistRequest
): Promise<Playlist> {
  const response = await apiRequest<Playlist>("/playlists", {
    method: "POST",
    body: JSON.stringify(request),
  });

  return response.data;
}
// Get a playlist by ID
export async function getPlaylistById(
  playlistId: number
): Promise<Playlist> {
  const response = await apiRequest<Playlist>(
    `/playlists/${playlistId}`
  );

  return response.data;
}
// Update an existing playlist
export async function updatePlaylist(
  playlistId: number,
  request: PlaylistRequest
): Promise<Playlist> {
  const response = await apiRequest<Playlist>(
    `/playlists/${playlistId}`,
    {
      method: "PUT",
      body: JSON.stringify(request),
    }
  );

  return response.data;
}
// Delete a playlist
export async function deletePlaylist(
  playlistId: number
): Promise<void> {
  await apiRequest<void>(`/playlists/${playlistId}`, {
    method: "DELETE",
  });
}
// Add a song to a playlist
export async function addSongToPlaylist(
  playlistId: number,
  songId: number
): Promise<Playlist> {
  const response = await apiRequest<Playlist>(
    `/playlists/${playlistId}/songs/${songId}`,
    {
      method: "POST",
    }
  );

  return response.data;
}
// Remove a song from a playlist
export async function removeSongFromPlaylist(
  playlistId: number,
  songId: number
): Promise<Playlist> {
  const response = await apiRequest<Playlist>(
    `/playlists/${playlistId}/songs/${songId}`,
    {
      method: "DELETE",
    }
  );

  return response.data;
}