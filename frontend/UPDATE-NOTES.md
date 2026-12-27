# Minlight Music — update notes

- Mobile navigation now uses a slide-in hamburger drawer with a backdrop.
- Mobile player no longer shows an expand icon or an expand button on the song title; swipe up to open the full player and swipe down to close it.
- Admin navigation is hidden unless the signed-in profile includes ADMIN/ROLE_ADMIN.
- Added admin album creation (metadata + album artwork) and per-track album assignment. Album tracks use the existing pending/approval workflow.
- Added an admin-only album-art upload API route. Album creation and deletion remain protected by the existing ROLE_ADMIN security rules.
- Album tracks without their own artwork fall back to the album cover.
- Added Cloudflare Pages SPA fallback and deployment instructions.

Security note: frontend visibility is only a convenience. Backend Spring Security rules are the actual authorization boundary.
