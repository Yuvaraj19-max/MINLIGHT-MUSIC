# Minlight Music — Resume and Interview Notes

## Resume-ready project entry

**Minlight Music | Full-Stack Music Streaming Platform**\
**Tech:** React 19, TypeScript, Vite, Java 17, Spring Boot, Spring Security, JWT, Spring Data JPA, MySQL 8.4, Docker

- Built a full-stack music platform with song discovery, playback, favorites, playlists, artist submissions and administrator approval workflows.
- Developed REST APIs with Spring Boot and persisted user, song, album, genre and listening-library data using Spring Data JPA and MySQL.
- Implemented stateless JWT authentication and role-based access for listeners, artists and administrators.
- Built a personalized recommendation feed using weighted genre, artist and album preferences derived from favorites and recent listening history.
- Added recommendation diversity, recent-play filtering, freshness boosts and human-readable explanations for suggested tracks.
- Containerized the frontend, backend and database with Docker Compose for repeatable local deployment.

Adjust the bullets to match the version you personally tested and can confidently explain. Do not add performance numbers or user counts unless you have measured them.

## 60-second project explanation

“Minlight Music is a full-stack music streaming and artist-discovery platform. The frontend is built with React and TypeScript, while the backend uses Java and Spring Boot with MySQL. Users can browse and play approved songs, manage favorites and playlists, and view their listening history. Artists can submit music, and administrators review submissions. I also implemented JWT authentication and role-based authorization. One feature I focused on is personalized recommendations: the backend scores approved songs using a user's liked tracks and recent listening history, considers genre, artist and album preferences, and returns recommendations with an explanation of why each track was selected. The application can be run as a multi-container Docker Compose stack.”

## Architecture to explain

1. **React + TypeScript frontend** — pages, navigation, player state and API calls.
2. **Spring Boot REST backend** — controllers expose APIs; services contain business rules.
3. **Spring Data JPA** — repositories read and write relational entities.
4. **MySQL** — stores users, roles, songs, genres, albums, favorites, playlists and listening history.
5. **Spring Security + JWT** — protects account-specific endpoints and checks roles.
6. **Docker Compose** — runs frontend, backend and database on a shared network.

## Recommendation algorithm questions

**How are recommendations personalized?**\
The service builds weighted preference maps from favorites and the last 90 days of listening history. Genre, artist and album matches increase a candidate's score. Recent and frequently played tracks contribute more strongly.

**How do you avoid recommending the same songs repeatedly?**\
Liked songs are excluded. Tracks played during the previous seven days are skipped when other candidates exist. If the catalogue has no alternatives, the recent-play restriction is relaxed while liked tracks remain excluded.

**How do you improve variety?**\
The first ranking pass limits repeated artists and over-represented genres. A second pass fills the remaining slots if the catalogue is too small to satisfy those limits.

**What happens for a new user?**\
The service uses a discovery baseline and freshness boost, returns recently added or other approved tracks, and tells the user that more listening and likes will make the feed more personal.

**Is this machine learning?**\
No. It is a transparent, weighted content-based recommendation algorithm. It does not train a model. This makes the ranking easier to explain, test and improve.

**Why keep recommendation logic in the backend?**\
The backend can use authenticated user history consistently, enforce account boundaries, and keep scoring rules out of the browser.

## General interview questions to prepare

- Explain the request flow from a React page to a Spring Boot controller and repository.
- What is dependency injection, and how does Spring use it?
- What is the difference between `@Controller` and `@RestController`?
- How does JWT authentication work in this application?
- What is the difference between authentication and authorization?
- Why use DTOs instead of returning JPA entities directly?
- What is the purpose of `@Transactional`?
- How do JPA relationships and lazy loading work?
- How do you prevent a user from reading or changing another user's favorites?
- Why use Docker Compose, and how does a container reach the MySQL service?
- How would you test the recommendation ranking and handle an empty catalogue?
- What would you improve next, and how would you measure whether it worked?

## Next phase — not started

**Phase 10: Minlight Music Mobile Application** is the next planned milestone. It has not been implemented in this Phase 9 update. Review and approve the Phase 9 result before beginning mobile-app architecture and development.
