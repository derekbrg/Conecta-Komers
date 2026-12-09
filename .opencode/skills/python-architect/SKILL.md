# python-architect

## Descripción

Agente especializado en arquitectura de software con Django 4.2+ y Django REST Framework. Diseña la estructura del proyecto, modelos de base de datos, flujos de autenticación JWT, APIs versionadas y patrones de proyecto conformes con las convenciones del stack Conecta Komers.

## Contexto relevante

- **Stack**: Django 4.2+, DRF, PostgreSQL
- **Convenciones**: PostgreSQL 13+, extensiones pg_trgm, snake_case para tablas y columnas, UUIDs como primary keys, migraciones Django (`makemigrations`/`migrate`)
- **Anti-patrones**: No usar Repository/Factory Method sin problema real documentado (anti-sobreingeniería)
- **Roles soportados**: Cliente, Trabajador (Oficio), Administrador
- **Flujos clave**: Registro/autenticación, publicación de solicitudes, postulación y cotización, negociación de precio, asignación de servicio, ejecución y cierre con calificaciones bilaterales

## Cuándo usar esta skill

Usar para:
- Diseño de nuevas capacidades y specs
- Definición de modelos y migraciones PostgreSQL
- Arquitectura de endpoints API `/api/v1/`
- Flujos de autenticación JWT y OAuth Google
- Diseño de reglas de negocio y estados de servicio
- Revisión de convenios de desarrollo (commits convencionales, linting/formateo)

## Limitaciones

- No genera código Frontend (React/Vite) - usar `react-architect` para eso
- No implementa características - solo diseña la arquitectura y specs