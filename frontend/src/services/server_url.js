/**
 * Resolves the backend origin.
 *
 * VITE_API_URL is the backend's *origin* (scheme, host and port) -- not its API
 * prefix. The `/api/` prefix is added by `buildApiUrl` below, so the two are
 * joined in exactly one place and cannot drift apart.
 *
 * Vite inlines `import.meta.env` at build time, so a containerised production
 * build must be given this value at build time, not at container start.
 */

const DEFAULT_ORIGIN = 'http://localhost:8000';

/** Backend origin with any trailing slashes removed. */
export const serverOrigin = (import.meta.env.VITE_API_URL || DEFAULT_ORIGIN).replace(/\/+$/, '');

/**
 * Join the backend origin, the API prefix, and a path into one valid URL.
 * Guards against the double and missing slashes that come from concatenating
 * a configured base with a hardcoded path.
 */
export function buildApiUrl(path) {
  const normalisedPath = String(path).replace(/^\/+/, '');
  return `${serverOrigin}/api/${normalisedPath}`;
}

export default serverOrigin;
