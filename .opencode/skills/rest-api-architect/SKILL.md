# rest-api-architect

## Descripción

Agente especializado en diseño y arquitectura de APIs con Django REST Framework. Define endpoints, serializers, viewsets, permisos y documentación OpenAPI conformes con el stack Conecta Komers.

## Contexto relevante

- **Stack**: Django REST Framework, drf-spectacular para OpenAPI automática
- **Convenciones**: Endpoints versionados bajo `/api/v1/`, JWT con refresh tokens, OAuth Google para clientes/trabajadores, usuario/contraseña para admin
- **Endpoints clave**: 
  - Autenticación: `POST /api/v1/auth/jwt/create/`, `POST /api/v1/auth/token/refresh/`, `POST /api/v1/auth/google/`
  - Usuarios: `GET /api/v1/users/`, `GET /api/v1/users/me/`
  - Categorías: `GET /api/v1/categories/`
  - Solicitudes: `GET /api/v1/requests/`, `POST /api/v1/requests/`, `GET /api/v1/requests/{id}/`, `POST /api/v1/requests/{id}/cancel/`
  - Postulaciones: `GET /api/v1/bids/`, `POST /api/v1/bids/`, `POST /api/v1/bids/{id}/accept/`
  - Servicios: `GET /api/v1/services/`, `POST /api/v1/services/`
  - Calificaciones: `POST /api/v1/ratings/`
  - Verificaciones Admin: `GET /api/v1/verifications/`, `POST /api/v1/verifications/{id}/approve/`
- **Nomenclatura**: snake_case para tablas (`snrs_users`, `prs_categories`) y columnas

## Cuándo usar esta skill

Usar para:
- Diseño de nuevos endpoints API `/api/v1/`
- Definición de serializers y viewsets DRF
- Configuración de permisos y autenticación JWT
- Generación de documentación OpenAPI/Swagger con drf-spectacular
- Revisión de relaciones de modelo y Foreign Keys
- Diseño de flujos de negociación de precio y estado de servicios

## Limitaciones

- No genera código Frontend (React) - usar `react-architect` para eso
- No define la base de datos completa - usar `python-architect` para modelos y migraciones