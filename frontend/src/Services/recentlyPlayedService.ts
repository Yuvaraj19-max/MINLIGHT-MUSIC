
import { apiRequest } from "./api";

export interface RecentlyPlayed {
  songId: number;
  title: string;
  artistName: string;
  audioUrl: string;
  coverImage: string;
  durationSeconds: number;
  playCount: number;
  lastPlayedAt: string;
}

// Record a song playback
export async function recordPlayback(
  songId: number
): Promise<RecentlyPlayed> {
  const response = await apiRequest<RecentlyPlayed>(
    `/recently-played/${songId}`,
    { method: "POST" }
  );

  return response.data;
}

// Get recently played songs
export async function getRecentlyPlayed(): Promise<RecentlyPlayed[]> {
  const response = await apiRequest<RecentlyPlayed[]>(
    "/recently-played"
  );

  return response.data;
}

// Clear recently played history
export async function clearRecentlyPlayed(): Promise<void> {
  await apiRequest<void>("/recently-played", {
    method: "DELETE",
  });
}
