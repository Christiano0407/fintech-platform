# Finance Plus - Fintech Platform

Plataforma de trading profesional para inversión en S&P 500 con autenticación JWT, suscripciones Stripe, y gráficos en tiempo real.

---

## Tabla de Contenidos

1. [Arquitectura](#arquitectura)
2. [Estructura del Proyecto](#estructura-del-proyecto)
3. [Tecnologías y Herramientas](#tecnologías-y-herramientas)
4. [Requisitos Previos](#requisitos-previos)
5. [Instalación Rápida](#instalación-rápida)
6. [Comandos](#comandos)
7. [Configuración](#configuración)
8. [API Endpoints](#api-endpoints)
9. [Desarrollo Local](#desarrollo-local)
10. [Testing](#testing)
11. [CI/CD Pipeline](#cicd-pipeline)
12. [Documentación](#documentación)

---

## Arquitectura

### Vista General - Microservicios

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PLANO DE CONTROL                                   │
│                           API REST + Event-Driven                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    API GATEWAY (nginx)                              │   │
│  │                    http://localhost:8080                             │   │
│  │    - Rate Limiting (brute force protection)                        │   │
│  │    - CORS Headers                                                   │   │
│  │    - Load Balancing                                                 │   │
│  │    - Security Headers (OWASP)                                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│              ┌─────────────────────┼─────────────────────┐                │
│              │                     │                     │                │
│              ▼                     ▼                     ▼                │
│  ┌───────────────────┐   ┌──────────────────────┐   ┌──────────────┐    │
│  │  Auth Service    │   │ Subscription Service │   │   Frontend   │    │
│  │  FastAPI + JWT   │   │  FastAPI + Stripe   │   │  Next.js 15  │    │
│  │  Puerto: 5000    │   │    Puerto: 5000     │   │ Puerto: 3000 │    │
│  │  Puerto ext: 5001 │   │   Puerto ext: 5002  │   │              │    │
│  └───────────────────┘   └──────────────────────┘   └──────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           PLANO DE DATOS                                    │
│                      PostgreSQL + MinIO (S3)                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────┐   ┌───────────────────┐   ┌───────────────────────┐  │
│  │   PostgreSQL 15   │   │      MinIO        │   │     Redis (Futuro)    │  │
│  │   Puerto: 5432   │   │   Puerto: 9000    │   │      Puerto: 6379     │  │
│  │                   │   │   Console: 9001   │   │                       │  │
│  │  - auth.users    │   │                   │   │  - Session Cache      │  │
│  │  - subscriptions │   │  - Archivos S3     │   │  - Rate Limiting      │  │
│  │  - market_data   │   │  - Backups         │   │                       │  │
│  └───────────────────┘   └───────────────────┘   └───────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                         EVENT-DRIVEN (Futuro)                              │
│                     WebSocket + Stripe Webhooks                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────┐   ┌───────────────────┐   ┌───────────────────────┐  │
│  │   WS Gateway      │   │  Stripe Webhooks  │   │   Kafka/RabbitMQ       │  │
│  │   Puerto: 8080/ws │   │   /webhooks/*     │   │   (Message Broker)     │  │
│  └───────────────────┘   └───────────────────┘   └───────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Mapa Maestro del Proyecto

```
fintech-platform/
│
├── 📁 apps/                          # Microservicios (Plano de Control)
│   │
│   ├── 📁 auth-service/              # Servicio de Autenticación
│   │   ├── 📁 app/
│   │   │   ├── 📁 core/              # Configuración, DB, Security
│   │   │   ├── 📁 models/            # Modelos SQLAlchemy
│   │   │   ├── 📁 routers/           # Endpoints API
│   │   │   └── 📁 schemas/           # Pydantic schemas
│   │   ├── 📁 tests/                 # Tests unitarios
│   │   ├── Dockerfile
│   │   ├── pyproject.toml
│   │   └── .env.example
│   │
│   └── 📁 subscription-service/      # Servicio de Suscripciones + Stripe
│       ├── 📁 app/
│       │   ├── 📁 core/              # Configuración, DB
│       │   ├── 📁 models/            # Modelos SQLAlchemy
│       │   ├── 📁 routers/           # Endpoints API
│       │   ├── 📁 schemas/           # Pydantic schemas
│       │   └── 📁 services/           # Lógica de Stripe
│       ├── 📁 tests/                 # Tests unitarios
│       ├── Dockerfile
│       ├── pyproject.toml
│       └── .env.example
│
├── 📁 frontend/                     # Aplicación Frontend
│   └── 📁 web-app/                  # Next.js 15 (App Router)
│       ├── 📁 app/                   # Páginas y layouts
│       │   ├── 📁 auth/              # Login, Register
│       │   ├── 📁 dashboard/         # Dashboard principal
│       │   └── 📁 subscription/      # Página de planes
│       ├── 📁 lib/                   # Utilidades, contextos
│       ├── 📁 public/                # Assets estáticos
│       ├── Dockerfile
│       ├── package.json
│       └── .env.example
│
├── 📁 infra/                        # Infraestructura
│   ├── 📁 nginx/                    # API Gateway
│   │   ├── conf.d/
│   │   │   └── api-gateway.conf     # Routing, CORS, Rate Limiting
│   │   ├── nginx.conf               # Configuración principal
│   │   └── Dockerfile
│   │
│   ├── 📁 postgres/                 # Scripts de Base de Datos
│   │   └── init.sql                 # Schema inicial
│   │
│   └── 📁 minio/                    # Storage (futuro)
│       └── .gitkeep
│
├── 📁 contracts/                    # Contratos API
│   └── openapi/
│       └── fintech-api.yaml
│
├── 📁 packages/                     # Paquetes compartidos (futuro)
│
├── 📁 .github/
│   └── 📁 workflows/
│       └── ci.yml                   # Pipeline CI/CD
│
├── 📄 docker-compose.yml            # Orquestación de contenedores
├── 📄 turbo.json                    # Configuración Turborepo
├── 📄 .env                          # Variables de entorno (NO committing)
├── 📄 .env.example                   # Template de variables
├── 📄 .gitignore                     # Archivos ignorados por Git
├── 📄 README.md                      # Este archivo
└── 📄 ruff.toml                      # Configuración linter Python
```

---

## Tecnologías y Herramientas

### Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Python** | 3.12+ | Lenguaje de programación |
| **FastAPI** | 0.115+ | Framework API REST |
| **SQLAlchemy** | 2.0+ | ORM Asíncrono |
| **asyncpg** | 0.30+ | Driver PostgreSQL async |
| **Pydantic** | 2.0+ | Validación de datos |
| **python-jose** | 3.3+ | Manejo de JWT |
| **passlib** | 1.7+ | Hashing de contraseñas (bcrypt) |
| **uv** | Latest | Gestor de paquetes/venv rápido |
| **Stripe** | 7.0+ | Procesamiento de pagos |

### Frontend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Next.js** | 15.0+ | Framework React con SSR/SSG |
| **React** | 19.0+ | Librería UI |
| **TypeScript** | 5.0+ | Tipado estático |
| **Tailwind CSS** | 3.4+ | Framework CSS |
| **pnpm** | 8+ | Gestor de paquetes rápido |
| **Turborepo** | Latest | Monorepo build system |

### Infraestructura

| Tecnología | Propósito |
|------------|-----------|
| **Docker** | Containerización |
| **Docker Compose** | Orquestación de servicios |
| **PostgreSQL** | Base de datos relacional |
| **MinIO** | Storage S3-compatible |
| **nginx** | API Gateway, Load Balancer |
| **GitHub Actions** | CI/CD Pipeline |

### Testing

| Tecnología | Propósito |
|------------|-----------|
| **pytest** | Framework de tests Python |
| **pytest-asyncio** | Tests asíncronos |
| **httpx** | Cliente HTTP para tests |
| **Playwright** | E2E testing (futuro) |

---

## Requisitos Previos

- **Docker** 24.0+
- **Docker Compose** 2.20+
- **Git** 2.40+
- **Python** 3.12+ (para desarrollo local)
- **Node.js** 22+ (para desarrollo local)

---

## Instalación Rápida

### 1. Clonar el repositorio

```bash
git clone <tu-repositorio>
cd fintech-platform
```

### 2. Configurar variables de entorno

```bash
# Copiar el template
cp .env.example .env

# Editar con tus valores
nano .env
```

### 3. Iniciar con Docker

```bash
# Construir e iniciar todos los servicios
docker compose up --build

# Iniciar en segundo plano
docker compose up -d --build
```

### 4. Verificar que funciona

```bash
# Health check del API Gateway
curl http://localhost:8080/nginx-health

# Health check del Auth Service
curl http://localhost:8080/health

# Frontend
open http://localhost:3000
```

---

## Comandos

### Docker Compose

```bash
# Levantar todos los servicios
docker compose up --build

# Levantar en segundo plano
docker compose up -d --build

# Ver logs
docker compose logs -f

# Ver logs de un servicio específico
docker compose logs -f auth_service
docker compose logs -f subscription_service
docker compose logs -f nginx

# Detener servicios
docker compose down

# Detener y eliminar volúmenes
docker compose down -v

# Reconstruir un servicio específico
docker compose up --build auth_service

# Ver estado de servicios
docker compose ps
```

### Desarrollo Local (sin Docker)

```bash
# ─── Auth Service ───
cd apps/auth-service
uv sync                          # Instalar dependencias
uv run uvicorn app.main:app --reload --port 5000

# ─── Subscription Service ───
cd apps/subscription-service
uv sync
uv run uvicorn app.main:app --reload --port 5001

# ─── Frontend ───
cd frontend/web-app
pnpm install                     # Instalar dependencias
pnpm dev                        # Desarrollo
pnpm build                      # Producción
pnpm lint                       # Linting
pnpm exec tsc --noEmit          # Type check
```

### Testing

```bash
# ─── Backend Tests ───
cd apps/auth-service
uv run pytest tests/ -v                    # Todos los tests
uv run pytest tests/ -v -m unit           # Solo unitarios
uv run pytest tests/ -v -m integration     # Solo integración

cd apps/subscription-service
uv run pytest tests/ -v

# ─── Frontend ───
cd frontend/web-app
pnpm test                           # Tests
pnpm test:coverage                  # Con coverage
```

### Base de Datos

```bash
# Conectar a PostgreSQL
docker exec -it fintech_postgres psql -U core -d core_db

# Ver tablas
\dt

# Ver estructura de tabla
\d auth.users
```

### MinIO (Storage)

```bash
# Acceder a MinIO Console
open http://localhost:9001

# Credenciales (del .env)
# MINIO_ROOT_USER: admin
# MINIO_ROOT_PASSWORD: minio_dev_password
```

---

## Configuración

### Variables de Entorno

Crea un archivo `.env` basado en `.env.example`:

```bash
# ════════════════════════════════════════════════════════════════
# POSTGRESQL
# ════════════════════════════════════════════════════════════════
POSTGRES_USER=core
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=core_db

# ════════════════════════════════════════════════════════════════
# DATABASE URL (usada por los servicios)
# ════════════════════════════════════════════════════════════════
DATABASE_URL=postgresql+asyncpg://core:your_secure_password@postgres:5432/core_db

# ════════════════════════════════════════════════════════════════
# MINIO (S3-compatible Storage)
# ════════════════════════════════════════════════════════════════
MINIO_ROOT_USER=admin
MINIO_ROOT_PASSWORD=your_secure_password
MINIO_BUCKET=core-storage
S3_ENDPOINT=http://minio:9000
S3_ACCESS_KEY=admin
S3_SECRET_KEY=your_secure_password

# ════════════════════════════════════════════════════════════════
# AUTH SERVICE
# ════════════════════════════════════════════════════════════════
AUTH_SECRET_KEY=generate_a_very_long_random_string

# ════════════════════════════════════════════════════════════════
# STRIPE (Test Mode - obtener de https://dashboard.stripe.com/test/apikeys)
# ════════════════════════════════════════════════════════════════
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_BASIC=price_...
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_ENTERPRISE=price_...

# ════════════════════════════════════════════════════════════════
# FRONTEND
# ════════════════════════════════════════════════════════════════
FRONTEND_URL=http://localhost:3000
```

### Stripe Test Mode

Para probar pagos sin gastar dinero real:

**Tarjetas de prueba:**
- `4242 4242 4242 4242` - Pago exitoso
- `4000 0000 0000 0002` - Pago declinado
- `4000 0025 0000 3155` - Requiere autenticación 3D Secure

**Detalles:**
- Fecha de expiración: Cualquier fecha futura
- CVC: 123
- Código postal: Cualquier código válido

### Crear Productos y Precios en Stripe

Para que los pagos funcionen, necesitas crear productos y precios reales en tu cuenta de Stripe:

1. **Acceder a Stripe Dashboard:**
   - Ve a https://dashboard.stripe.com/test/products
   - Asegúrate de estar en "Test Mode" (toggle en la esquina superior)

2. **Crear 3 productos:**
   - **Basic**: Plan básico ($9.99/mes)
   - **Pro**: Plan profesional ($19.99/mes)
   - **Enterprise**: Plan empresarial ($49.99/mes)

3. **Por cada producto:**
   - En la sección "Pricing", selecciona "Standard pricing"
   - Define el precio (ej: $9.99 USD, Recurring, Monthly)
   - Copia el "Price ID" (comienza con `price_...`)

4. **Actualizar la base de datos:**

   ```bash
   # Conectar a PostgreSQL
   docker exec -it fintech_postgres psql -U core -d core_db

   # Actualizar los stripe_price_id de cada plan
   UPDATE plans SET stripe_price_id = 'price_xxx' WHERE id = 1;
   UPDATE plans SET stripe_price_id = 'price_yyy' WHERE id = 2;
   UPDATE plans SET stripe_price_id = 'price_zzz' WHERE id = 3;
   ```

5. **Configurar Webhooks (opcional para desarrollo):**

   Para recibir eventos de Stripe (confirmación de pago):
   - Ve a https://dashboard.stripe.com/test/webhooks
   - Click "Add endpoint"
   - URL: `http://localhost:8080/api/subscriptions/webhook`
   - Selecciona eventos: `checkout.session.completed`, `customer.subscription.deleted`
   - Copia el "Signing secret" (comienza con `whsec_...`)
   - Actualiza `STRIPE_WEBHOOK_SECRET` en `.env`

---

## API Endpoints

### Auth Service

Base URL: `http://localhost:8080/api/auth`

| Method | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Registrar nuevo usuario | No |
| POST | `/login` | Iniciar sesión | No |
| POST | `/refresh` | Refrescar access token | No |
| GET | `/me` | Obtener perfil usuario | JWT |
| POST | `/logout` | Cerrar sesión | JWT |
| GET | `/health` | Health check | No |

### Subscription Service

Base URL: `http://localhost:8080/api/subscriptions`

| Method | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| GET | `/plans` | Listar planes disponibles | No |
| GET | `/plans/{id}` | Obtener plan específico | No |
| POST | `/subscribe` | Crear sesión de checkout | JWT |
| GET | `/me` | Mi suscripción activa | JWT |
| POST | `/cancel/{id}` | Cancelar suscripción | JWT |
| POST | `/webhook` | Webhook de Stripe | No |
| GET | `/health` | Health check | No |

### API Gateway

Base URL: `http://localhost:8080`

| Endpoint | Descripción |
|----------|-------------|
| `/nginx-health` | Health check de nginx |
| `/health` | Health check del Auth Service |

### Documentación API

- **Swagger UI**: http://localhost:8080/api/auth/docs
- **ReDoc**: http://localhost:8080/api/auth/redoc

---

## Desarrollo Local

### Configuración del entorno

```bash
# 1. Backend (dos terminales)
cd apps/auth-service
uv sync
uv run uvicorn app.main:app --reload --port 5000

cd apps/subscription-service
uv sync
uv run uvicorn app.main:app --reload --port 5001

# 2. Frontend
cd frontend/web-app
pnpm install
pnpm dev
```

### Flujo de trabajo

1. Crear rama desde `develop`:
   ```bash
   git checkout -b feature/mi-nueva-funcion
   ```

2. Hacer cambios y commit:
   ```bash
   git add .
   git commit -m "feat: descripción del cambio"
   ```

3. Push y crear PR:
   ```bash
   git push origin feature/mi-nueva-funcion
   ```

---

## Testing

### Estructura de Tests

```
apps/
├── auth-service/
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py           # Fixtures
│       └── test_auth.py          # Tests de auth
│
└── subscription-service/
    └── tests/
        ├── __init__.py
        ├── conftest.py
        └── test_subscriptions.py
```

### Ejecutar Tests

```bash
# Todos los tests del auth-service
cd apps/auth-service
uv run pytest tests/ -v --cov=app --cov-report=html

# Tests con coverage
cd apps/subscription-service
uv run pytest tests/ -v --cov=app

# Tests de frontend
cd frontend/web-app
pnpm test
pnpm test:coverage
```

---

## CI/CD Pipeline

El proyecto usa GitHub Actions para CI/CD:

### Jobs del Pipeline

1. **Lint** - Verificación de código (ruff, pnpm lint)
2. **Test Backend** - Tests unitarios con PostgreSQL
3. **Test Frontend** - Type check y build
4. **Docker Build** - Construcción de imágenes
5. **Security Scan** - Escaneo de vulnerabilidades (Trivy)
6. **E2E Tests** - Tests de extremo a extremo
7. **Deploy Staging** - Despliegue a staging (branch develop)
8. **Deploy Production** - Despliegue a producción (branch main)

### Variables Secretas Requeridas

Configurar en GitHub Secrets:
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `AWS_ACCESS_KEY_ID` (para producción)
- `AWS_SECRET_ACCESS_KEY` (para producción)

---

## Documentación

### Contratos API

Los contratos OpenAPI están en:
```
contracts/openapi/
└── fintech-api.yaml
```

### Diagrams

Los diagramas de arquitectura están basados en:
- `/mnt/c/Users/Chris/Documents/image_full_hd/arquitectura_finance_plus.png`
- `/mnt/c/Users/Chris/Documents/image_full_hd/fintech_mapa_maestro.png`
- `/mnt/c/Users/Chris/Documents/image_full_hd/finance_db_storage.png`

---

## Troubleshooting

### PostgreSQL no inicia

```bash
# Ver logs de PostgreSQL
docker compose logs postgres

# Verificar que el puerto no esté en uso
lsof -i :5434
```

### Auth Service no conecta a DB

```bash
# Verificar que postgres está healthy
docker compose ps postgres

# Ver logs
docker compose logs auth_service
```

### Frontend no conecta a API

```bash
# Verificar que nginx está corriendo
docker compose ps nginx

# Ver logs
docker compose logs nginx
```

### Reiniciar todo

```bash
docker compose down -v
docker compose up --build -d
```

---

## Licencia

MIT License - Ver archivo LICENSE para más detalles.
