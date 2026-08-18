# Contributing to Voice Genius

Thanks for taking the time to contribute. This document lists the exact commands
CI runs, so you can reproduce a green build locally before opening a pull
request.

## Prerequisites

| Tool | Version used in CI |
|---|---|
| Python | 3.12 |
| Node.js | 22 |
| ffmpeg | any recent build, on `PATH` |

`ffmpeg` and `ffprobe` are runtime requirements of the audio pipeline: `pydub`
shells out to them to decode uploads. The test suite does not need them — it
replaces the audio providers with fakes — but running the app does.

- **Debian/Ubuntu:** `sudo apt-get install ffmpeg`
- **macOS:** `brew install ffmpeg`
- **Windows:** `winget install Gyan.FFmpeg`, then reopen your terminal and check
  `ffmpeg -version` and `ffprobe -version` both resolve.

## Setting up

```bash
git clone <your-fork-url>
cd voice-genius

# Backend
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env             # works unmodified; set OPENAI_API_KEY to use the audio pipeline
python manage.py migrate         # creates db.sqlite3, no database server needed
python manage.py runserver

# Frontend, in a second terminal
cd frontend
npm ci
cp .env.example .env
npm run dev
```

The frontend is then at <http://localhost:5173> and the API at
<http://localhost:8000/api/>.

## The commands CI runs

These are exactly what `.github/workflows/ci.yml` executes. If all six pass
locally, CI will pass.

### Backend — from `backend/`

```bash
ruff check .                       # lint
ruff format --check .              # formatting
pytest                             # test suite
python manage.py check --deploy    # Django deployment checks
```

`check --deploy` is run with production-shaped environment variables in CI:

```bash
DEBUG=false \
DJANGO_SECRET_KEY=ci-only-key \
ALLOWED_HOSTS=example.com \
RECAPTCHA_SECRET_KEY=ci-only-key \
SECURE_SSL_REDIRECT=true \
python manage.py check --deploy
```

### Frontend — from `frontend/`

```bash
npm run lint                       # ESLint
npm test                           # Vitest
npm run build                      # production build
```

## Conventions

**Backend**

- **Views stay thin.** HTTP concerns only: validate through a serializer,
  delegate to `voiceApp/services.py`, map a domain exception to a status code.
- **Business logic lives in `voiceApp/services.py`;** calls to third-party
  services live in `voiceApp/providers.py`.
- **Never catch `Exception` broadly and return a plausible default.** Catch the
  specific error and raise an `AudioPipelineError` subclass with the right
  status. A failure that is reported as a success becomes a confidently wrong
  answer for the user.
- **`voiceApp` is deliberately not snake_case.** The name is recorded in the
  applied migration history and is the prefix of the
  `voiceApp_appformsubmission` table, so renaming it would break existing
  deployments. Ruff's `N999` is disabled for this reason; see
  `voiceApp/apps.py`.
- Line length is 100 characters.

**Frontend**

- **Components under ~150 lines**, each with one job. Stateful logic belongs in
  a hook under `src/hooks/`; components stay presentational.
- **No magic values.** Anything used twice, or that a reader would have to
  reverse-engineer, goes in `src/constants.js`.
- **`===` only** (enforced by `eqeqeq`) and **no `console.log`** (`console.warn`
  and `console.error` are allowed).
- **Build API URLs with `buildApiUrl`** from `src/services/server_url.js`. It is
  the only place the origin and the `/api/` prefix are joined.

## Pull requests

1. Branch from `main`.
2. Keep the change focused; unrelated fixes belong in separate PRs.
3. Add or update tests for behaviour you change.
4. Run the six commands above.
5. Describe what changed and why. Link any related issue.

**Never commit:** a `.env` file, an API key, a database file, or anything under
`media/`. If you add a new configuration variable, add it to the matching
`.env.example` and to the config table in the README in the same commit.

## Reporting bugs

Open an issue with the steps to reproduce, what you expected, what happened, and
your Python/Node/OS versions. For anything security-related, follow
[SECURITY.md](SECURITY.md) instead — do not open a public issue.

## Licence

Contributions are accepted under the [GNU GPL v3.0](LICENSE), the licence this
project is distributed under.
