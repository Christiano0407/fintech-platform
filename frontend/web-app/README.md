# Frontend Web App

Next.js 15 + pnpm + Docker

## Setup Local

```bash
# 1. Instalar dependencias
pnpm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# 3. Ejecutar en desarrollo
pnpm dev
```

## Docker

### Build Image

```bash
# Desde la carpeta frontend/web-app
docker build -t fintech-web-app .
```

### Run Contenedor

```bash
# Desarrollo (con hot-reload)
docker run -p 3000:3000 fintech-web-app:development

# Producción
docker run -p 3000:3000 fintech-web-app:production
```

### Build Multi-stage Específico

```bash
# Solo deps (optimizar cache)
docker build --target deps -t fintech-web-app:deps .

# Solo builder
docker build --target builder -t fintech-web-app:builder .

# Producción (distroless)
docker build --target production -t fintech-web-app:latest .
```

### Variables de Entorno en Runtime

```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://api:8000/api \
  -e NEXT_PUBLIC_WS_URL=ws://api:8000/ws \
  fintech-web-app:latest
```

### Docker Compose (desarrollo)

```yaml
services:
  web:
    build: .
    target: development
    ports:
      - "3000:3000"
    volumes:
      - .:/app
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost/api
```

## Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Desarrollo con hot-reload |
| `pnpm build` | Build de producción |
| `pnpm start` | Iniciar producción |
| `pnpm lint` | Linting |
