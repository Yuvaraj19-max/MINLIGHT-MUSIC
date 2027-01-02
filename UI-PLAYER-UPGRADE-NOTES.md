MINLIGHT MUSIC — UI / PLAYER UPDATE

Implemented in this source update:
- Reworked the compact player for small screens and desktop widths.
- Reworked expanded playback into an immersive full-screen now-playing view, with large artwork, progress, playback controls, volume and lyrics panel.
- Added a decorative waveform visual to the expanded player.
- Removed YouTube results and controls from the normal Search page.
- Added a dedicated YouTube Music page in the sidebar with its own search, language filter, results and load-more control.
- Kept existing player audio handling, lyrics API calls, attached YouTube playback and application routes.

Validation:
- TypeScript project check (`tsc -b`) passed.
- Vite production bundling could not be completed in this environment because the uploaded node_modules archive is missing the platform-specific Rolldown native binding. Reinstall dependencies on the development machine if Vite reports that optional dependency error.

Security / packaging:
- The root .env file is intentionally not included in the updated ZIP. Keep your existing local .env file private and do not upload or share it.
- node_modules, frontend dist, backend build output and Gradle caches are omitted; they are generated files and should be recreated by the normal build process.
- Backend source, frontend public assets, and backend uploads are preserved.
