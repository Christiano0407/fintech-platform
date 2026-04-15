# Fintech Platform - Trading Dashboard MVP

Plataforma de trading profesional para inversión en S&P 500 con autenticación JWT, suscripciones Stripe y gráficos en tiempo real.

## Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                        API GATEWAY (nginx)                      │
│                    http://localhost:8080                        │
└─────────────────────────────────────────────────────────────────┘
                    │                    │
                    ▼                    ▼
        ┌───────────────────┐   ┌──────────────────────┐
        │   Auth Service    │   │ Subscription Service │
        │   :5000           │   │      :5000           │
        │   FastAPI + JWT   │   │  FastAPI + Stripe    │
        └───────────────────┘   └──────────────────────┘
                    │                    │
                    └────────┬───────────┘
                             ▼
        ┌─────────────────────────────────────────────────────┐
        │              PostgreSQL (core_db)                 │
        │                      :5432                         │
        └─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                          │
│                    http://localhost:3000                       │
└─────────────────────────────────────────────────────────────────┘
```

## Servicios

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| API Gateway | 8080 | Routing, rate limiting, CORS |
| Auth Service | 5000 | JWT authentication |
| Subscription Service | 5000 | Stripe payments |
| Frontend | 3000 | Next.js dashboard |
| PostgreSQL | 5434 | Database |
| MinIO | 9000/9001 | S3-compatible storage |

## Quick Start

```bash
# 1. Levantar servicios
docker compose up -d

# 2. Esperar que postgres esté listo
sleep 5

# 3. Verificar health
curl http://localhost:8080/health
```

## Endpoints API

### Auth Service (`/api/auth`)

| Method | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| POST | `/api/auth/refresh` | Refrescar token |
| GET | `/api/auth/me` | Perfil del usuario |
| POST | `/api/auth/logout` | Cerrar sesión |

### Subscription Service (`/api/subscriptions`)

| Method | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/subscriptions/plans` | Listar planes |
| POST | `/api/subscriptions/subscribe` | Crear checkout |
| GET | `/api/subscriptions/me` | Mi suscripción |
| POST | `/api/subscriptions/webhook` | Webhook Stripe |

## Documentación API

- **OpenAPI 3.0**: `contracts/openapi/fintech-api.yaml`
- **Swagger UI**: http://localhost:8080/api/auth/docs
- **ReDoc**: http://localhost:8080/api/auth/redoc

## Stripe Test Mode

Tarjetas de prueba:
- `4242 4242 4242 4242` - Pago exitoso
- `4000 0000 0000 0002` - Pago declinado

## Estructura del Proyecto

```
fintech-platform/
├── apps/
│   ├── auth-service/           # FastAPI + JWT
│   └── subscription-service/   # FastAPI + Stripe
├── frontend/web-app/           # Next.js
├── infra/
│   └── nginx/                  # API Gateway
├── contracts/
│   └── openapi/               # OpenAPI specs
└── docker-compose.yml
```

## Configuración de Variables

```bash
# .env (no commiteable)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
AUTH_SECRET_KEY=your-secret-key
```

## Desarrollo

```bash
# Auth Service
cd apps/auth-service
uv sync
uv run fastapi dev

# Subscription Service
cd apps/subscription-service
uv sync
uv run fastapi dev

# Frontend
cd frontend/web-app
pnpm install
pnpm dev
```
