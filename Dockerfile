
ARG NODE_VERSION=22-bookworm-slim

# -----------------------------------------------------------------------------
# 1. Dependencies
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
# postinstall (prisma generate) needs the schema file to be present already
COPY prisma ./prisma
RUN npm ci --legacy-peer-deps

# -----------------------------------------------------------------------------
# 2. Build
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS build
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL=mysql://build:build@127.0.0.1:3306/build

RUN mkdir -p public && npx prisma generate && npm run build

# -----------------------------------------------------------------------------
# 3. Database setup (Berechtigungstabellen)
# -----------------------------------------------------------------------------
FROM deps AS database
WORKDIR /app
COPY prisma.config.ts ./
CMD ["npx", "--no-install", "prisma", "db", "execute", "--file", "prisma/permissions.sql"]

# -----------------------------------------------------------------------------
# 4. Runtime
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3379
# Without this the standalone server binds to localhost and is unreachable from
# outside the container.
ENV HOSTNAME=0.0.0.0

RUN groupadd --system app && useradd --system --gid app app \
  && mkdir -p /app/logs && chown app:app /app/logs

# The standalone bundle carries its own minimal node_modules and server.js.
COPY --from=build --chown=app:app /app/.next/standalone ./
# Static assets and the public folder are excluded from the bundle by design —
# in a CDN deployment they are served from somewhere else entirely.
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
# Kein separater Prisma-Ordner nötig: Der Client wird nach src/generated/prisma erzeugt
# und samt Query Compiler und MariaDB-Treiber in das Standalone-Bundle übernommen.

USER app
EXPOSE 3379

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/auth/providers').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
