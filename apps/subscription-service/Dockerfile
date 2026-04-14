# ═══════════════════════════════════════════════════════════════
# fintech-platform/apps/subscription-service/Dockerfile
# Mismo patrón multi-stage que auth-service
# ═══════════════════════════════════════════════════════════════

FROM python:3.12-slim AS deps

WORKDIR /build

COPY --from=ghcr.io/astral-sh/uv:0.5.11 /uv /usr/local/bin/uv

COPY pyproject.toml uv.lock ./

RUN uv sync \
    --frozen \
    --no-dev \
    --no-install-project \
    --compile-bytecode

# ───────────────────────────────────────────────────────────────
FROM deps AS builder

COPY app/ ./app/

RUN uv sync \
    --frozen \
    --no-dev \
    --compile-bytecode

# ───────────────────────────────────────────────────────────────
FROM builder AS development

RUN uv sync --frozen --compile-bytecode

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1
ENV ENVIRONMENT=development

EXPOSE 8002

CMD ["uv", "run", "fastapi", "dev", "app/main.py","--host", "0.0.0.0", "--port", "8002"]

# ───────────────────────────────────────────────────────────────
FROM gcr.io/distroless/python3-debian12 AS production

WORKDIR /app

COPY --from=builder /build/.venv /app/.venv
COPY --from=builder /build/app /app/app

ENV PYTHONPATH=/app/.venv/lib/python3.12/site-packages
ENV PYTHONUNBUFFERED=1
ENV ENVIRONMENT=production

USER nonroot

EXPOSE 8002

CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8002", "--workers", "2", "--no-access-log"]