# Frontend Web App - Next.js 15

Stack: Next.js 15 (App Router) + TypeScript + pnpm + Turborepo + Docker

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

## Troubleshooting

```bash
# Ver logs del contenedor
docker logs -f <container_id>

# Reconstruir sin cache
docker build --no-cache -t fintech-web-app .

# Entrar al contenedor
docker run -it fintech-web-app:development /bin/sh

# Ver imágenes
docker images | grep fintech

# Eliminar imagen
docker rmi fintech-web-app:latest

# Ver contenedores activos
docker ps

# Detener contenedor
docker stop <container_id>
```

## Build Stages

| Stage | Uso | Base Image |
|-------|-----|------------|
| `deps` | node_modules | node:22-alpine |
| `builder` | Compilación | node:22-alpine |
| `development` | Dev local | node:22-alpine |
| `production` | Deploy | distroless/nodejs22-debian12 |
