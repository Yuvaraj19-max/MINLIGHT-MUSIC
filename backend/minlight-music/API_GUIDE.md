# MINLIGHT MUSIC API updates

## Swagger / OpenAPI
Run the application and open `http://localhost:8080/swagger-ui.html`. The OpenAPI JSON is at `/v3/api-docs`.

## Standard response format
Successful JSON responses are wrapped as:
```json
{ "success": true, "message": "Request successful", "data": {}, "timestamp": "2026-11-15T00:00:00Z" }
```
Errors use the same envelope with `success: false`; validation details are in `data`. HTTP status codes remain meaningful. Empty `204 No Content` responses remain empty.

## Pagination and sorting
All collection endpoints retain their existing list route for backward compatibility and gain `/page` routes. Default page is `0`, default size is `10`, maximum size is `100`. Page numbering is zero-based.

- `GET /api/songs/page?page=0&size=10&sortBy=createdAt&direction=desc`
- `GET /api/songs/pending/page?page=0&size=10` (ADMIN)
- `GET /api/albums/page?page=0&size=10&sortBy=createdAt&direction=desc`
- `GET /api/genres/page?page=0&size=10&sortBy=createdAt&direction=desc`
- `GET /api/favorites/page?page=0&size=10&sortBy=createdAt&direction=desc` (authenticated)
- `GET /api/recently-played/page?page=0&size=10&sortBy=lastPlayedAt&direction=desc` (authenticated)
- `GET /api/playlists/page?page=0&size=10&sortBy=createdAt&direction=desc` (authenticated)

Song sort fields: `createdAt`, `updatedAt`, `title`, `artistName`, `durationSeconds`. Album sort fields: `id`, `title`. Genre sort fields: `id`, `name`. Invalid page, size, sort field, or direction returns HTTP 400.

## Song filters
Combined filters can be used together or individually:
`GET /api/songs/filter?title=love&artistName=arijit&genreId=1&albumId=2&page=0&size=10&sortBy=createdAt&direction=desc`
Only approved songs are returned. Existing `/search`, `/search/artist`, `/genre/{id}/page`, and `/album/{id}/page` routes remain available.

## Frontend integration note
The JSON response body is now wrapped in `data`. In React, read `const payload = await response.json(); const songs = payload.data.content` for a paginated endpoint. A non-paginated list uses `payload.data`.
