# Minlight Music — Music Experience and Phase 8 Notes

## Expanded music player
- Select a Minlight song to play it in the persistent bottom player.
- Use the expand control to open the large now-playing view.
- The expanded view includes artwork, track details, lyrics, and an attached YouTube video action when one exists.

## Lyrics
- Lyrics can be entered in Artist Studio before submitting a track.
- Once the track is approved, listeners can view the lyrics in the expanded player.
- Only the song uploader or an administrator can save lyric edits.
- Lyrics are stored in the `songs.lyrics` database column.

## YouTube attachment
- In Artist Studio, enter the title and artist, then choose **Search YouTube**.
- Select an embeddable result before submitting the track.
- The selected YouTube video ID is stored on the song as `youtube_video_id`.
- The expanded player offers **Watch attached YouTube video**.
- The Search page continues to support direct YouTube search and embedded playback.
- YouTube playback is provided through YouTube's embedded player; the app does not download or extract YouTube audio.
- API availability and search quota depend on the Google Cloud project and YouTube Data API key configuration.

## Production configuration
- Local development and local Docker use `application.properties`.
- Production uses `application-prod.properties` with `SPRING_PROFILES_ACTIVE=prod`.
- Set production values in the host's secret/environment settings: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `YOUTUBE_API_KEY`, and `CORS_ALLOWED_ORIGINS`.
- Back up the existing database before running `backend/minlight-music/PRODUCTION_SCHEMA_UPDATE.sql`.
- The production profile uses Hibernate schema validation; it does not automatically alter the production schema.
- The frontend defaults to same-origin `/api`, with Vite and Nginx proxying requests to Spring Boot.

## Verification boundary
The changed TypeScript/TSX files passed a syntax transpilation check. Full frontend dependency installation/build and backend Gradle tests could not be run in the isolated environment because required packages and the Gradle distribution were not available offline. Run `npm ci`, `npm run build`, `npm run lint`, and `./gradlew test` locally before deployment.
