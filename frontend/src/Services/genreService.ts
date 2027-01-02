
import { apiRequest } from "./api";

export interface Genre {
  id: number;
  name: string;
}

export async function getGenres(): Promise<Genre[]> {
  const response = await apiRequest<Genre[]>("/genres");
  return response.data;
}

export async function getGenreById(id: number): Promise<Genre> {
  const response = await apiRequest<Genre>(`/genres/${id}`);
  return response.data;
}

export async function createGenre(name: string): Promise<Genre> {
  const response = await apiRequest<Genre>("/genres", {
    method: "POST",
    body: JSON.stringify({ name: name.trim() }),
  });
  return response.data;
}

export async function deleteGenre(id: number): Promise<void> {
  await apiRequest<void>(`/genres/${id}`, {
    method: "DELETE",
  });
}
