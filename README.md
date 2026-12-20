# The Overview Effect

A one-page site about what seeing Earth from space does to a person.
Public home: https://migueldeguzman.github.io/overview-effect/
Also served by Cloudflare at https://overview-effect.migueldeguzmandev.workers.dev (same content, not canonical).

Static HTML, CSS and vanilla JS in `public/`. No build step.

- `npm test` runs the site checks.
- `npm run dev` serves the site locally.
- GitHub Pages publishes automatically on merge to `main` (`.github/workflows/pages.yml`).
- `npm run deploy` publishes the Cloudflare copy (assets Worker `overview-effect`, config in `wrangler.jsonc`).

