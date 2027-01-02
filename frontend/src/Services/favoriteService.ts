
import { apiRequest } from "./api";

export interface Favorite {
  id: number;
  songId: number;
  title: string;
  artistName: string;
  audioUrl: string;
  coverImage: string;
  durationSeconds: number;
  favoritedAt: string;
}

export async function getFavorites(): Promise<Favorite[]> {
  const response = await apiRequest<Favorite[]>("/favorites");
  return response.data;
}

export async function addFavorite(songId: number): Promise<Favorite> {
  const response = await apiRequest<Favorite>(`/favorites/${songId}`, {
    method: "POST",
  });
  return response.data;
}

export async function removeFavorite(songId: number): Promise<void> {
  await apiRequest<void>(`/favorites/${songId}`, {
    method: "DELETE",
  });
}

export async function checkFavorite(songId: number): Promise<boolean> {
  const response = await apiRequest<boolean>(
    `/favorites/${songId}/check`
  );
  return response.data;
}
