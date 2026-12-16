# node:22-alpine from Google's mirror of Docker Hub, which needs no Docker Hub
# sign-in: on 2026-12-16 the runners' own Docker Hub credentials were refused
# (401), and the deploy couldn't pull the image. Same image, same digest.
FROM mirror.gcr.io/library/node:22-alpine AS base

RUN apk add --no-cache python3

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM mirror.gcr.io/library/node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=base /app/.next/standalone ./
COPY --from=base /app/.next/static ./.next/static
# The Markdown copies of the integration pages, for AI tools.
COPY --from=base /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
