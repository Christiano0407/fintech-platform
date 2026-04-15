# ═══════════════════════════════════════════════════════════════
# fintech-platform/frontend/web-app/Dockerfile
# Next.js 15 — multi-stage con output standalone + distroless
# Requiere en next.config.ts: output: 'standalone'
# ═══════════════════════════════════════════════════════════════

# ───────────────────────────────────────────────────────────────
# STAGE 1: deps — instala node_modules con pnpm
# ───────────────────────────────────────────────────────────────
FROM node:22-alpine AS deps

WORKDIR /app

# Dependencias para sharp
RUN apk add --no-cache python3 make g++

# Habilitar pnpm via corepack
RUN corepack enable pnpm

# Copiar solo manifests de dependencias (cache layer)
COPY package.json pnpm-lock.yaml .npmrc ./

# Instalar dependencias
RUN pnpm install

# ───────────────────────────────────────────────────────────────
# STAGE 2: builder — compila Next.js
# ───────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

RUN corepack enable pnpm

# Copiar node_modules del stage deps
COPY --from=deps /app/node_modules ./node_modules

# Copiar todo el código fuente
COPY . .

# Variables en build time (públicas — prefijo NEXT_PUBLIC_)
ARG NEXT_PUBLIC_API_URL=http://localhost/api
ARG NEXT_PUBLIC_WS_URL=ws://localhost/ws
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL
ENV NEXT_TELEMETRY_DISABLED=1

# Build genera .next/standalone gracias a output: 'standalone' en next.config.ts
RUN pnpm build

# ───────────────────────────────────────────────────────────────
# STAGE 3: development — Next.js dev server con hot-reload
# ───────────────────────────────────────────────────────────────
FROM node:22-alpine AS development

WORKDIR /app

RUN corepack enable pnpm

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_API_URL=http://localhost/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=development

EXPOSE 3000

CMD ["pnpm", "dev"]

# ───────────────────────────────────────────────────────────────
# STAGE 4: production — distroless nodejs, ~110 MB
# standalone output contiene solo lo necesario
# ───────────────────────────────────────────────────────────────
FROM gcr.io/distroless/nodejs22-debian12 AS production

WORKDIR /app

# standalone: servidor Next.js autocontenido
COPY --from=builder /app/.next/standalone ./
# static: assets CSS/JS compilados
COPY --from=builder /app/.next/static ./.next/static
# public: imágenes, fonts, Lottie JSONs
COPY --from=builder /app/public ./public

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

USER nonroot

EXPOSE 3000

# server.js es generado por Next.js standalone
CMD ["server.js"]