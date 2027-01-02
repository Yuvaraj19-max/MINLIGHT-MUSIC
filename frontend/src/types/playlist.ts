
import type { Song } from '../data/songs';

export interface Playlist {
  id: number;
  name: string;
  description: string | null;
  coverImage: string | null;
  songs: Song[];
  createdAt: string;
  updatedAt: string;
  songCount: number;
}
