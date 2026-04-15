# ═══════════════════════════════════════════════════════════════
# STAGE 1: deps — descarga e instala dependencias Python con uv
# Solo se reconstruye cuando pyproject.toml o uv.lock cambian
# ═══════════════════════════════════════════════════════════════

FROM python:3.12-slim AS deps

WORKDIR /deps

RUN pip install uv

COPY pyproject.toml uv.lock ./

RUN uv sync --no-install-project --no-dev --frozen

# ═══════════════════════════════════════════════════════════════
# STAGE 2: builder — copia código y compila bytecode
# ═══════════════════════════════════════════════════════════════

FROM deps AS builder

WORKDIR /build

COPY pyproject.toml uv.lock ./
COPY app/ ./app/

RUN uv sync --frozen --no-dev --compile-bytecode

# ═══════════════════════════════════════════════════════════════
# STAGE 3: development — para correr con hot-reload en local
# Tiene shell, uv, y monta volumen de código
# NO va a producción nunca
# ═══════════════════════════════════════════════════════════════
FROM builder AS development

WORKDIR /build

# En dev instalamos también dependencias de desarrollo (pytest, httpx...)
RUN uv sync --frozen --compile-bytecode

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

EXPOSE 5000

# fastapi dev habilita hot-reload automáticamente
CMD ["uv", "run", "fastapi", "dev", "app/main.py", "--host", "0.0.0.0", "--port", "5000"]

# ═══════════════════════════════════════════════════════════════
# STAGE 4: production — distroless, sin shell, mínimo superficie
# De ~840 MB → ~80 MB (Python distroless es más grande que static)
# ═══════════════════════════════════════════════════════════════
FROM gcr.io/distroless/python3-debian12 AS production

WORKDIR /app

# Copiar .venv completo del builder (contiene asyncpg, fastapi, sqlalchemy...)
COPY --from=builder /build/.venv /app/.venv

# Copiar solo el código fuente de la app
COPY --from=builder /build/app /app/app

# Python encuentra los packages en el .venv copiado
ENV PYTHONPATH=/app/.venv/lib/python3.12/site-packages
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# nonroot = uid 65532, ya existe en distroless — no crear usuarios
USER nonroot

EXPOSE 5000

# nonroot = uid 65532, ya existe en distroless — no crear usuarios
USER nonroot

EXPOSE 5000

# Forma exec — sin shell intermedio — distroless no tiene bash
CMD ["/app/.venv/bin/uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "5000", "--workers", "2", "--no-access-log"]
