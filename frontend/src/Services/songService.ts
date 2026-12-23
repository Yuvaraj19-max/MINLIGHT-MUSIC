
import { apiRequest } from "./api";

// Song response structure from Spring Boot
export interface Song {
  id: number;
  title: string;
  artistName: string;
  audioUrl: string;
  coverImage: string;
  durationSeconds: number;
  genreId: number;
  genreName: string;
  albumId: number | null;
  albumTitle: string | null;
  status: string;
  description?: string | null;
  lyrics?: string | null;
  youtubeVideoId?: string | null;
}

// Spring Boot pagination response
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// Get all approved songs
export async function getSongs(): Promise<Song[]> {
  const response = await apiRequest<Song[]>("/songs");
  return response.data;
}

// Get paginated songs
export async function getSongsPage(
  page = 0,
  size = 10,
  sortBy = "createdAt",
  direction = "desc"
): Promise<PageResponse<Song>> {
  const response = await apiRequest<PageResponse<Song>>(
    `/songs/page?page=${page}&size=${size}&sortBy=${sortBy}&direction=${direction}`
  );

  return response.data;
}

// Search songs by title
export async function searchSongsByTitle(
  title: string,
  page = 0,
  size = 10
): Promise<PageResponse<Song>> {
  const params = new URLSearchParams({
    title,
    page: String(page),
    size: String(size),
  });

  const response = await apiRequest<PageResponse<Song>>(
    `/songs/search/page?${params.toString()}`
  );

  return response.data;
}

// Search songs by artist
export async function searchSongsByArtist(
  artistName: string,
  page = 0,
  size = 10
): Promise<PageResponse<Song>> {
  const params = new URLSearchParams({
    artistName,
    page: String(page),
    size: String(size),
  });

  const response = await apiRequest<PageResponse<Song>>(
    `/songs/search/artist/page?${params.toString()}`
  );

  return response.data;
}

// Filter songs by genre
export async function getSongsByGenre(
  genreId: number,
  page = 0,
  size = 10
): Promise<PageResponse<Song>> {
  const response = await apiRequest<PageResponse<Song>>(
    `/songs/genre/${genreId}/page?page=${page}&size=${size}`
  );

  return response.data;
}

// Filter songs by album
export async function getSongsByAlbum(
  albumId: number,
  page = 0,
  size = 10
): Promise<PageResponse<Song>> {
  const response = await apiRequest<PageResponse<Song>>(
    `/songs/album/${albumId}/page?page=${page}&size=${size}`
  );

  return response.data;
}

export interface SongFilterParams {
  title?: string;
  artistName?: string;
  genreId?: number;
  albumId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: "asc" | "desc";
}

export interface SongPage {
  content: Song[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

// Filter songs
export async function filterSongs(
  params: SongFilterParams
): Promise<SongPage> {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });

  const response = await apiRequest<SongPage>(
    `/songs/filter?${query.toString()}`
  );

  return response.data;
}

// Search songs by title
export async function searchSongs(title: string): Promise<Song[]> {
  const query = new URLSearchParams({ title });

  const response = await apiRequest<Song[]>(
    `/songs/search?${query.toString()}`
  );

  return response.data;
}

// YouTube song structure
export interface YouTubeSong {
  externalId: string;
  title: string;
  artistName: string;
  coverImage: string;
  embedUrl: string;
  source: "YOUTUBE";
}

// YouTube search response
export interface YouTubeSearchResponse {
  songs: YouTubeSong[];
  totalResults: number;
  nextPageToken: string;
}

// Search YouTube songs with pagination
export async function searchYouTubeSongs(
  query: string,
  language = "All",
  limit = 20,
  pageToken?: string
): Promise<YouTubeSearchResponse> {
  const params = new URLSearchParams({
    query,
    language,
    limit: String(limit),
  });

  if (pageToken) {
    params.set("pageToken", pageToken);
  }

  const response = await apiRequest<YouTubeSearchResponse>(
    `/youtube/search?${params.toString()}`
  );

  return response.data;
}
