# 🎵 Minlight Music

### Your Music. Your Mood. Your World.

Minlight Music is a full-stack music streaming and artist-discovery platform built to bring listeners and creators together through a modern listening experience.

**Discover music. Feel every beat. Share your sound.**

## Features

### Listener experience
- Music catalogue browsing, search, albums and genres.
- Persistent music player with shuffle, repeat and playback queue.
- Favorites, custom playlists and recently played history.
- Personalized **For You** recommendations using liked songs and listening history.
- Recommendation insights showing preferred genres and artists.
- Explainable recommendations with a short reason for each suggested track.
- Lyrics and artist-attached YouTube video support.
- Equalizer presets and 8D stereo panning.
- Audius track integration and a separate YouTube Music discovery page.

### Artist and administration
- Artist Studio for audio and cover uploads.
- Pending song submissions and admin approval workflow.
- Album management and song metadata.
- Uploader/admin permissions for lyric and attached-video updates.

### Platform
- JWT-based authentication and role-based authorization.
- Spring Boot REST API with MySQL persistence.
- Docker Compose development deployment.
- Responsive web interface for desktop, tablet and mobile browsers.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Backend | Java 17, Spring Boot, Spring Data JPA, Spring Security |
| Database | MySQL 8.4 |
| Authentication | JWT |
| Deployment | Docker, Docker Compose, Netlify, Railway |

## Run locally

1. Copy `.env.example` to `.env` and fill in the required local secrets.
2. Start the complete stack from the repository root:

   ```bash
   docker compose up --build -d
   ```

3. Open the frontend at `http://localhost:3000`.
4. The backend API is available at `http://localhost:8080`.

Do not commit `.env` or publish real API keys, JWT secrets, or database passwords.

For local development outside Docker, configure the database credentials in your shell environment before starting the Spring Boot application.

## Personalized recommendations API

`GET /api/recommendations?limit=24`

- Requires an authenticated user.
- `limit` accepts values from 1 to 50.
- Uses liked tracks and the user's last 90 days of listening history.
- Weights genre, artist and album preferences, with more influence given to recent and frequently played tracks.
- Avoids tracks played in the last seven days when other eligible tracks exist.
- Applies artist/genre diversity and a new-release discovery boost.
- Excludes liked tracks from recommendations.
- Returns top genre/artist insights and a reason for each recommendation.

See [PHASE9_IMPLEMENTATION.md](PHASE9_IMPLEMENTATION.md) for the algorithm and interview notes.

## Live application

**[Listen to Minlight Music](https://minlightmusic.netlify.app)**

## Project vision

Built for music lovers, created for artists, and powered by passion.

**Minlight Music — Let the Music Speak.**
