
import { apiRequest } from "./api";
import type { Song } from "./songService";

export async function getPendingSongs(): Promise<Song[]> {
  const response = await apiRequest<Song[]>("/songs/pending");
  return response.data;
}

export async function approveSong(songId: number): Promise<Song> {
  const response = await apiRequest<Song>(
    `/songs/${songId}/approve`,
    { method: "PUT" }
  );
  return response.data;
}

export async function rejectSong(songId: number): Promise<Song> {
  const response = await apiRequest<Song>(
    `/songs/${songId}/reject`,
    { method: "PUT" }
  );
  return response.data;
}
