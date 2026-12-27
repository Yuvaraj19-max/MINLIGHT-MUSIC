import { apiRequest } from "./api";

export interface Album {
  id: number;
  title: string;
  artistName: string | null;
  coverImage: string | null;
  releaseDate: string | null;
  description: string | null;
}

export interface CreateAlbumRequest {
  title: string;
  artistName: string;
  coverImage: string;
  releaseDate?: string;
  description: string;
}

export async function getAlbums(): Promise<Album[]> {
  const response = await apiRequest<Album[]>("/albums");
  return response.data;
}

export async function getAlbumById(id: number): Promise<Album> {
  const response = await apiRequest<Album>(`/albums/${id}`);
  return response.data;
}

export async function searchAlbums(title: string): Promise<Album[]> {
  const params = new URLSearchParams({ title });
  const response = await apiRequest<Album[]>(`/albums/search?${params.toString()}`);
  return response.data;
}

export async function createAlbum(album: CreateAlbumRequest): Promise<Album> {
  const response = await apiRequest<Album>("/albums", {
    method: "POST",
    body: JSON.stringify(album),
  });
  return response.data;
}

export interface AdminAlbumTrackRequest {
  title: string;
  artistName: string;
  audioUrl: string;
  coverImage: string;
  albumId: number;
  genreId: number;
}
export async function submitAlbumTrack(track: AdminAlbumTrackRequest): Promise<void> {
  await apiRequest("/songs", { method: "POST", body: JSON.stringify(track) });
}
