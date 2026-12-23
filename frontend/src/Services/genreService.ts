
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
