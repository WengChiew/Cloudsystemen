# ---------- Stage 1: build ----------
FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- Stage 2: production ----------
FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
RUN apk upgrade --no-cache

COPY package*.json ./
RUN npm ci --omit=dev \
    && rm -rf /usr/local/lib/node_modules/npm

COPY --from=build /app/dist ./dist
COPY views ./views
COPY public ./public

ARG APP_VERSION=dev
ARG BUILD_DATE=unknown
ENV APP_VERSION=$APP_VERSION
ENV BUILD_DATE=$BUILD_DATE

USER node
EXPOSE 3000
STOPSIGNAL SIGINT
CMD ["node", "dist/index.js"]