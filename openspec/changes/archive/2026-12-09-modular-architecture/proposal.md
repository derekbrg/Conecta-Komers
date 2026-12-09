# Proposal

## Why

Arquitectura modular Django + React para el marketplace Conecta Komers. El proyecto requiere una estructura escalable que organice la lógica de negocio en aplicaciones Django independientes manteniendo compatibilidad con el stack tecnológico actual (Django 4.2+, DRF, PostgreSQL, React + Vite + Tailwind). Este cambio sienta las bases para implementar los 8 Must del proyecto sin resortar a patrones Repository/Factory Method sin necesidad documentada.

## What Changes

### Nueva capacidad: users
- Modelo User extendido con email/telefono únicos, rol (cliente/trabajador/admin), estado de ciclo de vida
- Auth JWT + OAuth Google
- Verificación INE/RFC admin

### Nueva capacidad: requests
- CRUD completo de solicitudes de servicio
- Filtrado por categoría y código postal
- Flujo de cancelación con límites de tasa

### Nueva capacidad: bids
- Postulaciones múltiples por solicitud
- Regla: máximo un servicio activo por trabajador
- Negociación de precio dentro de postulaciones

### Nueva capacidad: services
- Asignación de servicio
- Estado de servicio (asignado, completado, cancelado)
- Bloqueo de trabajador mientras tenga servicio activo

### Nueva capacidad: ratings
- Cierre bilateral con calificación 1-5 estrellas
- Requisito de ambas calificaciones para cerrar servicio
- Modelo de calificación bilateral

### Nueva capacidad: verifications
- Verificación manual de trabajadores (INE, RFC, foto)
- Aprobación por administrador
- Flujo: admin aprueba → trabajador puede postular

### Capabilidades modificadas:
- Ninguna (cambio verdefield, no hay caps existentes que modificar)

## Impacto

### Código afectado:
- `users/models.py`, `users/views.py`, `users/urls.py`, `users/serializers.py`
- `bids/models.py`, `bids/views.py`, `bids/serializers.py`
- `services/models.py`, `services/views.py`, `services/urls.py`
- `ratings/models.py`, `ratings/views.py`, `ratings/serializers.py`
- `verifications/models.py`, `verifications/views.py`, `verifications/serializers.py`

### APIs afectadas:
- Endpoints `/api/v1/` versionados DRF
- Autenticación JWT + OAuth Google
- Documentación OpenAPI drf-spectacular

### Dependencias externas:
- PostgreSQL 13+ con extensión pg_trgm
- Django REST Framework
- drf-spectacular para Swagger automático
- React + Vite + Tailwind (frontend separado)

### Restricciones:
- No Repository/Factory Method sin necesidad documentada (constitución del proyecto)
- snake_case para tablas y columnas
- UUIDs como primary keys
- Migraciones por makemigrations/migrate (nunca manual)
- LFPDPPP: datos sensibles (email, teléfono, INE, RFC) cifrados en tránsito y reposo