import { apiRequest } from "./api";

export interface Album {
  id: number;
  title: string;
  artistName: string | null;
  coverImage: string | null;
  releaseDate: string | null;
  description: string | null;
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

  const response = await apiRequest<Album[]>(
    `/albums/search?${params.toString()}`
  );

  return response.data;
}