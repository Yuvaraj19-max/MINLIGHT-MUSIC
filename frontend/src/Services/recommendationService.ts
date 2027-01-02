import { apiRequest } from "./api";
import type { Song } from "./songService";

export interface RecommendedSong {
  song: Song;
  reason: string;
}

export interface RecommendationFeed {
  recommendations: RecommendedSong[];
  topGenres: string[];
  topArtists: string[];
  likedSongCount: number;
  listeningHistoryCount: number;
  personalized: boolean;
  message: string;
}

export async function getRecommendations(limit = 24): Promise<RecommendationFeed> {
  const response = await apiRequest<RecommendationFeed>(
    `/recommendations?limit=${encodeURIComponent(String(limit))}`,
  );

  if (!response.success || !response.data) {
    throw new Error(response.message || "Unable to load recommendations.");
  }

  return response.data;
}
