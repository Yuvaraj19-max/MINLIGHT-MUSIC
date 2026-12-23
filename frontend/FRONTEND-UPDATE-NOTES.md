# MINLIGHT MUSIC — Frontend update notes

## What's changed

- Reworked the sidebar with grouped navigation, a consistent brand mark, active states, Premium shortcut, creator/admin preview links, and a compact icon-only mobile layout.
- Refreshed the top navigation and profile dropdown. The profile name, email, and avatar initial now use saved profile data.
- Added a CSS 3D vinyl hero on Home, floating 3D artist orb, subtle 3D music-card hover depth, and raised Premium plan cards.
- Added responsive layouts, focus-visible keyboard states, and reduced-motion support.
- Connected Profile edits to the Navbar and Home greeting.
- Added a frontend-only session flag. Register/Login set the demo session; Logout clears it and returns to Login. Passwords are never stored.
- Connected saved Autoplay preference to track-end playback. When enabled, playback continues to the next track and wraps to the start of the current queue.
- Settings now notify the app when theme/autoplay values are saved or reset. Equalizer update events remain connected to the player.
- Improved the Help form: requests are saved locally in the browser instead of being sent to a placeholder email address.
- Added Artist Studio and Admin Review preview pages. Artists can submit track metadata into a local review queue; the Admin preview can approve/reject those entries.
- Kept existing Home, Search, Library, Favourites, Recently Played, Playlists, music player, and modal workflows in place.

## Important frontend-only limitations

This is still a frontend prototype. Login/register are not secure authentication and do not verify credentials. Session state is stored in localStorage only. Do not use this for real accounts until Spring Security/JWT is connected.

Artist Studio currently saves submission metadata only; the selected audio file is not uploaded or retained. Admin Review operates on the same browser's localStorage and is not protected by an admin role. Support requests are stored locally and are not delivered to a support team.

Audio quality is a saved preference; actual bitrate depends on the audio variants supplied by the backend. Crossfade is currently a saved preference and is not yet applied to playback. Premium selection is a preview; payment/subscription processing is not connected.

## Run locally

From the `frontend` folder:

```bash
npm install
npm run dev
```

For a production check:

```bash
npm run build
```

The source passed TypeScript (`tsc -b`) and ESLint checks in the editing environment. Vite bundling could not be verified in the Linux editing environment because the uploaded Windows `node_modules` archive did not contain the matching Rolldown native binding. Reinstall dependencies on the Windows development machine with `npm install` before building.
