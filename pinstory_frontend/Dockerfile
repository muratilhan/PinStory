# Build context: monorepo kökü (docker-compose: context: .)
FROM node:22-alpine AS build

WORKDIR /app

ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_API_URL=

ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
ENV VITE_API_URL=$VITE_API_URL

COPY pinstory_frontend/package.json pinstory_frontend/package-lock.json ./
RUN npm ci

COPY pinstory_frontend/index.html ./
COPY pinstory_frontend/tsconfig.json pinstory_frontend/tsconfig.app.json pinstory_frontend/tsconfig.node.json pinstory_frontend/vite.config.ts ./
COPY pinstory_frontend/public ./public
COPY pinstory_frontend/src ./src

RUN npm run build

FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 443

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=5 \
  CMD wget -qO- http://127.0.0.1/health >/dev/null || exit 1
