# Phase 9 — Advanced Personalized Music Recommendations

## Goal

Turn the original recommendation list into an explainable, account-specific discovery feed. The recommendation service does not use a third-party AI model; it uses a transparent weighted-scoring algorithm based on data already stored by Minlight Music.

## Delivered in this phase

### 1. Preference signals
The engine learns from:
- Liked songs: genre, artist and album affinity.
- Listening history from the last 90 days.
- Play frequency, capped per track so one song cannot grow without bound.
- Recency, so recent listening activity influences the profile more strongly.

### 2. Candidate selection
- Only approved songs are eligible.
- Songs already in the user's favorites are excluded.
- Songs played during the last seven days are skipped when other candidates exist.
- If that leaves no candidates, the recent-play restriction is relaxed; liked songs remain excluded.
- A small discovery baseline and a freshness boost help users with limited history discover recently added music.

### 3. Ranking and diversity
- Genre, artist and album affinity contribute to each candidate's score.
- Recent listening receives a stronger weight than older activity.
- The first selection pass limits repeated artists and over-concentrated genres.
- A second pass fills remaining slots when the catalogue is too small to satisfy the diversity limits.
- The endpoint supports a bounded result count (1–50; default 24).

### 4. Explainability and taste insights
Each recommendation includes a short reason such as:
- “Because you enjoy [genre]”
- “More from [artist]”
- “Matches your taste in [genre] and [artist]”
- “Recently added”
- “A fresh discovery for you”

The feed also returns the user's leading genres and artists, favorite count, recent-history count, and whether enough activity exists for personalization.

### 5. Frontend experience
The For You page presents:
- A personalized feed header.
- Favorite/listening activity indicators.
- Top genre and artist chips.
- Per-track recommendation explanations.
- Refresh, loading, empty and error states.
- Existing play, like and add-to-playlist actions.

The For You navigation item is shown only to authenticated users.

## API

`GET /api/recommendations?limit=24`

The response follows the application's standard `ApiResponse` envelope. The payload contains:
- `recommendations`: entries containing `song` and `reason`.
- `topGenres`, `topArtists`.
- `likedSongCount`, `listeningHistoryCount`.
- `personalized`, `message`.

The endpoint is authenticated because its results are derived from private account activity.

## Relevant implementation files

### Backend
- `controller/RecommendationController.java`
- `service/RecommendationService.java`
- `dto/RecommendationFeedResponse.java`
- `dto/RecommendedSongResponse.java`
- `repository/FavoriteRepository.java`
- `repository/RecentlyPlayedRepository.java`
- `repository/SongRepository.java`
- `security/SecurityConfig.java`

### Frontend
- `Services/recommendationService.ts`
- `pages/Recommendations/Recommendations.tsx`
- `pages/Recommendations/Recommendations.css`
- `components/music/MusicCard.tsx`
- `components/music/MusicCard.css`
- `components/layout/Sidebar.tsx`
- `App.tsx`

## Interview explanation

“I implemented a personalized recommendation feed using a weighted content-based ranking approach. The backend builds a preference profile from favorites and the user's recent listening history. It scores approved tracks using genre, artist and album affinity, adds recency and freshness signals, filters recently played and liked tracks, and applies simple artist/genre diversity rules. The API also explains why a track was recommended, and the React page displays the recommendations with the existing player, favorites and playlist actions.”

## Verification checklist

Run these from the project root:

```bash
cd frontend
npm ci
npm run build
npm run lint
```

Then:

```bash
cd ../backend/minlight-music
./gradlew test
./gradlew bootJar
```

Finally, from the repository root:

```bash
docker compose up --build -d
docker compose ps
```

The isolated ZIP review environment could not download Gradle or npm dependencies, so a full dependency-backed build/test has not been certified here. Run the commands above in the normal development environment before deployment.
