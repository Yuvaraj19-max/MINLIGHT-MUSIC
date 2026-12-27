# Minlight Music deployment update

## Recommended free frontend host: Cloudflare Pages
Keep the Spring Boot API on Railway and deploy this Vite frontend to Cloudflare Pages.

1. Push the `frontend` folder to a GitHub repository (or use the repo root with the frontend root directory set to `frontend`).
2. In Cloudflare Pages, connect the repository.
3. Set the root directory to `frontend`.
4. Build command: `npm run build`
5. Build output directory: `dist`
6. Add environment variable `VITE_API_BASE_URL` with the public Railway API base URL, ending in `/api`.
7. Add the new Cloudflare Pages origin to Railway's `CORS_ALLOWED_ORIGINS` environment variable.
8. Redeploy the Railway backend after updating CORS, then redeploy Pages.

The `public/_redirects` file is included for static SPA fallback compatibility. If using Cloudflare Pages, verify direct refreshes on routes such as `/login` and `/register`.

## About the “Powered by Netlify” label
The uploaded frontend source does not contain the text, badge markup, or a Netlify badge script. It is therefore not something I could remove from the source bundle. Check the deployed page's injected scripts, browser extensions, or the Netlify deployment/preview UI. Switching the frontend host to Cloudflare Pages will avoid Netlify's hosting UI, but first confirm whether the badge is actually part of the webpage.

## Admin-only album workflow
- Album metadata and cover creation is restricted by backend `ROLE_ADMIN` checks.
- Album cover upload has its own admin-only endpoint.
- Admins can add tracks to an album. New tracks enter the existing pending approval queue; approve them in Admin Review before they appear to listeners.
- Album browsing remains public. The frontend hides the Admin Review navigation item unless the profile includes `ADMIN`/`ROLE_ADMIN`; backend authorization remains the real security boundary.

## Validation
TypeScript project compilation (`tsc -b`) passed in the provided environment. A full Vite build could not be completed here because the uploaded `node_modules` contains platform-specific native dependencies from a different operating system. The backend Gradle test could not run because the Gradle distribution was not available offline.
