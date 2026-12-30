import { apiRequest } from "./api";
import type { Song } from "./songService";

// Fetch personalized recommendations for the logged-in user.
export async function getRecommendations(): Promise<Song[]> {
  const response = await apiRequest<Song[]>("/recommendations");
  return response.data;
}
