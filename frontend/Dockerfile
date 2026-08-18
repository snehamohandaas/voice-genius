# syntax=docker/dockerfile:1

# --- Stage 1: build the static bundle -----------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app

# Vite inlines VITE_* variables into the bundle at build time, so they must be
# supplied here rather than at container start.
ARG VITE_API_URL=http://localhost:8000
ARG VITE_RECAPTCHA_SITE_KEY=
ENV VITE_API_URL=$VITE_API_URL \
    VITE_RECAPTCHA_SITE_KEY=$VITE_RECAPTCHA_SITE_KEY

# Copy manifests first so the dependency layer is cached across source changes.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Stage 2: serve the built assets ------------------------------------------
# nginx serves the compiled bundle. The Vite dev server is not a production
# server: it is unoptimised, single-process, and assumes a trusted network.
FROM nginx:1.27-alpine AS runtime

COPY --from=builder /app/dist /usr/share/nginx/html

# Single-page app routing: unknown paths fall back to index.html.
RUN printf '%s\n' \
    'server {' \
    '  listen 8080;' \
    '  server_name _;' \
    '  root /usr/share/nginx/html;' \
    '  index index.html;' \
    '  location / { try_files $uri $uri/ /index.html; }' \
    '  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {' \
    '    expires 1y;' \
    '    add_header Cache-Control "public, immutable";' \
    '  }' \
    '}' > /etc/nginx/conf.d/default.conf \
    && rm -f /etc/nginx/conf.d/default.conf.bak

# Run unprivileged. Port 8080 is used because binding 80 requires root.
RUN touch /var/run/nginx.pid \
    && chown -R nginx:nginx /var/run/nginx.pid /var/cache/nginx /usr/share/nginx/html

USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
