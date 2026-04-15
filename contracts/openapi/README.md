# Fintech Platform API - OpenAPI Specification

## Base URL

| Environment | URL |
|-------------|-----|
| Development | `http://localhost:8080` |
| Production | `https://api.fintech-platform.com` |

---

## Authentication

Todas las rutas protegidas requieren el header `Authorization: Bearer <access_token>`.

### Flujo de Autenticación

```
1. POST /api/auth/register    → Crear cuenta
2. POST /api/auth/login       → Obtener tokens
3. GET  /api/auth/me          → Ver perfil (requiere token)
4. POST /api/auth/refresh     → Renovar tokens (usar refresh_token)
5. POST /api/auth/logout      → Invalidar sesión
```

---

## Endpoints

### Auth Service (`/api/auth`)

#### POST `/api/auth/register`
Registra un nuevo usuario en el sistema.

**Request Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña_segura_123",
  "first_name": "Juan",
  "last_name": "Pérez"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "usuario@ejemplo.com",
  "first_name": "Juan",
  "last_name": "Pérez",
  "is_active": true,
  "email_verified": false,
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

#### POST `/api/auth/login`
Inicia sesión y retorna tokens JWT.

**Request Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña_segura_123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

#### GET `/api/auth/me` 🔒
Obtiene el perfil del usuario autenticado.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "usuario@ejemplo.com",
  "first_name": "Juan",
  "last_name": "Pérez",
  "is_active": true,
  "email_verified": false,
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

#### POST `/api/auth/refresh`
Renueva los tokens usando el refresh token.

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

#### POST `/api/auth/logout` 🔒
Cierra la sesión del usuario.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "message": "Successfully logged out"
}
```

---

### Subscription Service (`/api/subscriptions`)

#### GET `/api/subscriptions/plans`
Lista todos los planes de suscripción disponibles.

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Basic",
    "description": "Para usuarios que inician",
    "price": 9.99,
    "currency": "USD",
    "interval": "monthly",
    "features": ["Gráficos básicos", "10 alertas"],
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  },
  {
    "id": 2,
    "name": "Pro",
    "description": "Para traders activos",
    "price": 29.99,
    "currency": "USD",
    "interval": "monthly",
    "features": ["Gráficos avanzados", "Alertas ilimitadas", "API access"],
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

---

#### POST `/api/subscriptions/subscribe` 🔒
Crea una sesión de checkout en Stripe.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| plan_id | integer | Yes | ID del plan a suscribir |
| user_id | uuid | Yes | ID del usuario |
| user_email | email | Yes | Email del usuario |

**Response (200):**
```json
{
  "session_id": "cs_test_abc123...",
  "checkout_url": "https://checkout.stripe.com/c/pay/..."
}
```

---

#### GET `/api/subscriptions/me` 🔒
Obtiene la suscripción activa del usuario.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | uuid | Yes | ID del usuario |

**Response (200):**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "plan_id": 2,
  "status": "active",
  "stripe_subscription_id": "sub_123...",
  "current_period_start": "2024-01-15T00:00:00Z",
  "current_period_end": "2024-02-15T00:00:00Z",
  "created_at": "2024-01-15T10:30:00Z",
  "plan": {
    "id": 2,
    "name": "Pro",
    "price": 29.99,
    "currency": "USD",
    "interval": "monthly"
  }
}
```

---

#### POST `/api/subscriptions/webhook
Endpoint para recibir eventos de Stripe.

**Headers:**
```
Stripe-Signature: <webhook_signature>
```

**Eventos soportados:**
| Event | Descripción |
|-------|-------------|
| `checkout.session.completed` | Pago completado exitosamente |
| `customer.subscription.deleted` | Suscripción cancelada |

---

## Stripe Test Cards

Para pruebas en modo desarrollo:

| Card Number | Result |
|-------------|--------|
| `4242 4242 4242 4242` | Pago exitoso |
| `4000 0000 0000 0002` | Pago declinado |
| `4000 0025 0000 3155` | Requiere autenticación 3D Secure |

**Test Data:**
- MM/YY: Cualquier fecha futura
- CVC: 123
- Email: Cualquier

---

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado |
| 400 | Bad Request - Solicitud inválida |
| 401 | Unauthorized - Token inválido/expirado |
| 403 | Forbidden - Sin permisos |
| 404 | Not Found - Recurso no encontrado |
| 409 | Conflict - Recurso ya existe |
| 429 | Too Many Requests - Rate limit excedido |
| 500 | Internal Server Error |

---

## Rate Limits

| Endpoint | Limite |
|----------|--------|
| `/api/auth/*` | 5 req/min/IP |
| `/api/subscriptions/*` | 30 req/min/IP |
| `/webhooks/*` | Sin límite (Stripe reintenta) |
