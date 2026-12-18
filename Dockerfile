# syntax=docker/dockerfile:1

# murha.me as a container: Node builds the site, and the image that runs
# holds nginx and the built files, nothing else. No Node, no npm, no
# source code. Base images are pinned by digest; dependabot moves them.
#
#   docker build -t murha-me .
#   docker run --rm -p 8080:8080 murha-me      http://localhost:8080

FROM docker.io/library/node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build
WORKDIR /app

# dependencies first: this layer is reused until the lock file changes
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# content/projects/murha-me/stats.json is written by CI from git before
# the build, so the image needs no git history
COPY . .
RUN npm run build

FROM docker.io/nginxinc/nginx-unprivileged:alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e

LABEL org.opencontainers.image.title="murha.me" \
      org.opencontainers.image.description="Personal portfolio styled as a small OS, served by nginx" \
      org.opencontainers.image.url="https://murha.me" \
      org.opencontainers.image.source="https://github.com/mvrhaa/portfolio" \
      org.opencontainers.image.licenses="UNLICENSED"

# the site's own server config and headers, the same files as in deploy/
COPY deploy/nginx/container.conf /etc/nginx/conf.d/default.conf
COPY deploy/nginx/snippets/ /etc/nginx/snippets/
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
