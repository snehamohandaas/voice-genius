# Voice Genius — frontend

React + Vite single-page app for the Voice Genius application.

Setup, configuration reference, and the API documentation live in the
[root README](../README.md). This file covers only what is specific to working
inside `frontend/`.

## Layout

| Path | Responsibility |
|---|---|
| `src/pages/Home.jsx` | The page. Composes hooks and components; holds no logic of its own. |
| `src/components/` | Presentational components. |
| `src/hooks/` | Stateful logic: recording, playback, session id, pipeline, contact form. |
| `src/services/server_url.js` | The one place the API origin and `/api/` prefix are joined. |
| `src/services/commonAPI.js` | axios wrapper. Rejects with `ApiError` carrying the real status. |
| `src/services/allAPI.js` | The two endpoint calls. |
| `src/constants.js` | Shared values — session TTL, pipeline steps, page size, toast timing. |
| `src/data/products.js` | The product list shown on the contact form. |

## Commands

```bash
npm ci

npm run dev        # dev server on :5173
npm run lint       # ESLint
npm test           # Vitest
npm run build      # production bundle into dist/
npm run preview    # serve the built bundle on :4173
```

## Conventions

- **Components stay under ~150 lines and presentational.** Stateful logic goes
  into a hook in `src/hooks/`.
- **No magic values.** Anything used twice belongs in `src/constants.js`.
- **`===` only** (`eqeqeq`), and **no `console.log`** — `console.warn` and
  `console.error` are allowed.
- **Build URLs with `buildApiUrl`.** Do not concatenate the origin by hand;
  `VITE_API_URL` is the origin only and does not include `/api`.
- **`VITE_*` variables are inlined at build time and are public.** A production
  Docker image takes them as build arguments. Never put a secret in one.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for the full conventions.
