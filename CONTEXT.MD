# Conecta Komers - Contexto del Proyecto

## Descripción General

**Conecta Komers** es un marketplace web de servicios de oficio para México. El plataforma conecta clientes con trabajadores (oficios) verificados, permitiendo publicar solicitudes, recibir postulaciones, cotizar, asignar servicios y calificaciones bilaterales al cerrar el trabajo.

### Propósito
Facilitar la conexión entre personas que necesitan servicios de oficio (plomería, albañilería, etc.) y profesionales verificados, sin procesar pagos dentro de la plataforma (el pago ocurre directamente entre cliente y trabajador).

---

## Stack Tecnológico

### Backend
- **Framework**: Django 4.2+ + Django REST Framework
- **Autenticación**: JWT con refresh tokens + OAuth Google para clientes/trabajadores; usuario/contraseña para administradores
- **Base de datos**: **PostgreSQL** (entorno de producción)
- **Validación**: Ruff (linting) y Black (formateo)
- **Documentación API**: OpenAPI/Swagger automático con drf-spectacular

### Frontend
- **Framework**: React con Vite
- **Estilado**: Tailwind CSS o similar (según configuración)
- **Consumo de API**: Endpoints versionados bajo `/api/v1/`

### Base de Datos
- **PostgreSQL** como motor de base de datos oficial
- Datos sensibles deben cifrarse en tránsito y en reposo
- Cumplimiento con LFPDPPP (normativa mexicana de protección de datos)
- Migraciones gestionadas por Django ORM (`makemigrations`/`migrate`)

---

## Roles de Usuarios

### 1. **Cliente**
- Publica solicitudes de servicio
- Recibe postulaciones de trabajadores
- Negocia precio dentro de postulaciones activas
- Elije trabajador y asigna servicio
- Confirma completado y califica al trabajador (1-5 estrellas)
- Cancela solicitudes antes de asignación (con límites de tasa)

### 2. **Trabajador (Oficio)**
- Se registra con categorías de oficio y código postal de zona
- Verificado por administrador (INE, RFC, foto)
- Postula a solicitudes que coincidan con su categoría y zona postal
- Envía cotizaciones y descripciones de oferta
- Negocia precio con cliente dentro de postulaciones
- Ejecuta servicio asignado y lo marca como completado
- Califica al cliente al cerrar el servicio
- **Regla**: Máximo un servicio asignado a la vez; bloqueado para nuevas postulaciones mientras tenga servicio activo

### 3. **Administrador**
- Verifica trabajadores (revisa INE, RFC, foto)
- Gestiona usuarios (bloquear/desbloquear)
- Crea categorías de oficio dinámicamente
- Panel de control completo

---

## Flujo Principal del MVP

1. **Registro y autenticación**: Usuarios se registran con nombre, email (único), teléfono (único), dirección, código postal y contraseña. Email y teléfono deben verificarse antes de usar la plataforma.

2. **Publicación de solicitudes**: Cliente crea solicitud con categoría, descripción, dirección, código postal y presupuesto opcional.

3. **Postulación y cotización**: Trabajadores de categorías y zona matching ven y se postulan a solicitudes con cotización y descripción de oferta.

4. **Negociación de precio**: Cliente y trabajador intercambian ofertas de precio dentro de postulaciones activas.

5. **Asignación de servicio**: Cliente elige trabajador de postulaciones aceptadas; el trabajador queda bloqueado para nuevas postulaciones mientras tenga servicio activo.

6. **Ejecución y cierre**: Trabajador ejecuta servicio, marca completado, cliente confirma. Ambos califican bilateralmente (1-5 estrellas). Sin ambas calificaciones, servicio no se cierra.

7. **Perfil público**: Muestra trabajos realizados, calificaciones recibidas y número de teléfono solo si hay consentimiento explícito.

8. **Panel admin**: Gestiona usuarios, verifica trabajadores y crea categorías dinámicamente.

---

## Endpoints API (Versionados `/api/v1/`)

### Autenticación
- `POST /api/v1/auth/jwt/create/` - Obtener JWT tokens
- `POST /api/v1/auth/token/refresh/` - Refrescar token
- `POST /api/v1/auth/google/` - OAuth Google

### Usuarios
- `GET /api/v1/users/` - Listar usuarios (según permisos)
- `GET /api/v1/users/me/` - Perfil actual

### Categorías
- `GET /api/v1/categories/` - Listar categorías

### Solicitudes
- `GET /api/v1/requests/` - Listar solicitudes filtradas por categoría/CP
- `POST /api/v1/requests/` - Crear solicitud
- `GET /api/v1/requests/{id}/` - Detalle solicitud
- `POST /api/v1/requests/{id}/cancel/` - Cancelar solicitud

### Postulaciones
- `GET /api/v1/bids/` - Listar postulaciones
- `POST /api/v1/bids/` - Crear postulación con cotización
- `POST /api/v1/bids/{id}/accept/` - Aceptar postulación

### Servicios
- `GET /api/v1/services/` - Listar servicios
- `POST /api/v1/services/` - Asignar servicio

### Calificaciones
- `POST /api/v1/ratings/` - Crear calificación

### Verificaciones (Admin)
- `GET /api/v1/verifications/` - Listar verificaciones pendientes
- `POST /api/v1/verifications/{id}/approve/` - Aprobar verificación

---

## Requisitos Clave (del Specification)

### Must (Obligatorio)
- Registro con email y teléfono únicos
- JWT con refresh tokens + OAuth Google
- Postulaciones múltiples por solicitud
- Regla: Un servicio activo por trabajador a la vez
- Cierre bilateral con calificación 1-5 estrellas
- Verificación manual de trabajadores (INE, RFC, foto)
- Matching por categoría y código postal
- Panel admin para gestión de usuarios y categorías

### Should (Recomendado)
- Negociación de precio dentro de postulaciones
- Cancelación de solicitudes (con límites de tasa)
- Retirada de postulaciones antes de aceptación

### Could (Opcional)
- Exposición de número de teléfono con consentimiento
- Integración WhatsApp (solo mostrar número, sin click-to-chat)

---

## Convenios de Desarrollo

- **Lenguaje**: Código, nombres de variables, tablas y endpoints en **inglés**
- **Documentación**: Comentarios de negocio, mensajes de UI y commits en **español**
- **Commits**: Conventional Commits con tipos `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`
- **Base de datos**: PostgreSQL (no SQLite en producción)
  - Motor recomendado: PostgreSQL 13+ con extensión pg_trgm para búsquedas texto completo
  - Nomenclatura de tablas: `snake_case` (ej: `usr_users`, `prc_categories`)
  - Nomenclatura de columnas: `snake_case` (ej: `full_name`, `postal_code`)
  - Primary keys: UUID generado por aplicación (no serial auto-increment)
  - Índices obligatorios: categoría, código postal y estado de solicitud en tablas respectivas
  - Foreign keys: definidas y aplicadas por Django ORM con `on_delete=models.CASCADE` o `SET_NULL` según negocio
  - Migraciones: `python manage.py makemigrations` y `python manage.py migrate`; nunca modificar schemas manualmente
  - Datos sensibles (email, teléfono, INE, RFC): deben manejarse con `NULL` permitido y validación de formato; nunca almacenarse en texto puro si no es necesario
  - Soft delete: no aplicarse en el MVP; uso de campo `estado` en solicitudes y servicios para controlar ciclo de vida
  - No usar patrones Repository o Factory Method a menos que resuelvan un problema real documentado (anti-sobreingeniería según constitución)
- **API**: Versionada bajo `/api/v1/`, stateless authentication, paginación estándar, errores estructurados
- **Calidad**: Ruff + Black para backend; ESLint + Prettier para frontend (según configuración)
- **No permitido**: Patrones Repository/Factory Method sin problema real documentado

---