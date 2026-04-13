# ---------- BUILD ----------
FROM node:20-alpine AS builder

WORKDIR /app
RUN npm install -g pnpm

COPY . .
RUN pnpm install
RUN pnpm build

# ---------- RUNTIME ----------
FROM gcr.io/distroless/nodejs20

WORKDIR /app

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["server.js"]