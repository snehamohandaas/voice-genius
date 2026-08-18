# syntax=docker/dockerfile:1

# --- Stage 1: build the Python dependencies -----------------------------------
# Compilers and headers stay in this stage so they never reach the final image.
FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

RUN apt-get update && apt-get install -y --no-install-recommends \
        gcc \
        build-essential \
        pkg-config \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN python -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip \
    && /opt/venv/bin/pip install -r requirements.txt

# --- Stage 2: runtime ---------------------------------------------------------
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH"

# ffmpeg is a runtime requirement: pydub shells out to it to decode uploads.
RUN apt-get update && apt-get install -y --no-install-recommends \
        ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Run as an unprivileged user; a compromised process should not own the image.
RUN groupadd --system --gid 1001 app \
    && useradd --system --uid 1001 --gid app --create-home app

COPY --from=builder /opt/venv /opt/venv

WORKDIR /app
COPY --chown=app:app . .

# Writable paths for collected static files and generated audio.
RUN mkdir -p /app/staticfiles /app/media && chown -R app:app /app

USER app

# Static files are collected at build time so the runtime filesystem can stay
# read-only apart from the media volume. A build-time placeholder key is used
# because collectstatic must not require the real production secrets.
RUN DEBUG=false \
    DJANGO_SECRET_KEY=build-time-only-not-used-at-runtime \
    ALLOWED_HOSTS=localhost \
    RECAPTCHA_SECRET_KEY=build-time-only \
    python manage.py collectstatic --noinput

EXPOSE 8000

# Gunicorn, not `manage.py runserver`. The development server is single-threaded,
# unsupervised, and explicitly not for production use.
CMD ["gunicorn", "VoiceGenius.wsgi:application", \
     "--bind", "0.0.0.0:8000", \
     "--workers", "3", \
     "--timeout", "120", \
     "--access-logfile", "-", \
     "--error-logfile", "-"]
