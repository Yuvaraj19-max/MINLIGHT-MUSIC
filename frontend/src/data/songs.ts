export interface Song {
  id: number;
  title: string;
  artist: string;
  image: string;
  audioUrl: string;
  lyrics?: string;
  youtubeVideoId?: string | null;
}

export const trendingSongs: Song[] = [
  {
    id: 1,
    title: 'Midnight Dreams',
    artist: 'Luna Waves',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400',
    audioUrl: '/audio/demo-song-1.mp3'
  },
  {
    id: 2,
    title: 'Lost in Rhythm',
    artist: 'Neon Sky',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400',
    audioUrl: '/audio/demo-song-2.mp3'
  },
  {
    id: 3,
    title: 'Purple Horizon',
    artist: 'Echo Nights',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
    audioUrl: '/audio/demo-song-3.mp3'
  },
  {
    id: 4,
    title: 'Silent Memories',
    artist: 'Dream Chaser',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400',
    audioUrl: '/audio/demo-song-4.mp3'
  }
];