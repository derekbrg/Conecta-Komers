# Design

## Context

Proyecto Conecta Komers: marketplace web de servicios de oficio para México. Arquitectura modular Django 4.2+ + DRF + React Vite Tailwind. Base de datos PostgreSQL 13+ con pg_trgm. Sin Repository/Factory Method sin necesidad documentada (constitución). LFPDPPP compliance para datos sensibles.

## Goals

**Goals:**
- Estructura escalable organizando lógica en apps Django independientes (users, bids, services, ratings, verifications)
- APIs versionadas /api/v1/ con DRF y autenticación JWT + OAuth Google
- Cumplir 8 Must del CONTEXT.MD: registro único email/telefono, postulaciones múltiples, servicio activo por trabajador, cierre bilateral calificación 1-5, verificación INE/RFC, matching categoría+CP, panel admin
- Separación clara entre backend Django y frontend React

**Non-Goals:**
- No implementar Repository/Factory Method sin necesidad documentada
- No SQLite en producción (PostgreSQL obligatorio)
- No autenticación social completa beyond OAuth Google

## Decisions

1. **Arquitectura modular Django**: Cada capacidad (users, bids, services, ratings, verifications) como app Django independiente con sus propios models, views, urls, tests. Facilita mantenimiento y escalado.

2. **API versionada /api/v1/**: Todos los endpoints bajo prefijo /api/v1/ con DRF DefaultRouter. Consistente con convenios del proyecto.

3. **Autenticación JWT + OAuth Google**: SimpleJWT para access/refresh tokens + Google OAuth2 para login social. User model extendido con rol y campo estado.

4. **Base de datos PostgreSQL 13+**: Con extensión pg_trgm para búsquedas texto completo. Índices obligatorios en categoría, código postal y estado.

5. **Patrones a evitar**: No usar Repository/Factory Method a menos que resuelva un problema real documentado (anti-sobreingeniería según constitución del proyecto).

6. **LFPDPPP compliance**: Datos sensibles (email, teléfono, INE, RFC) deben manejarse con NULL permitido y validación de formato. NUNCA almacenar en texto puro si no es necesario. Cifrado en tránsito y reposo.

7. **Frontend separ React + Vite + Tailwind**: APIs consumidas desde http://127.0.0.1:8000/api/v1/ con axios. Componentes UI con Tailwind CSS.

## Risks / Trade-offs

- **[Risk]**: Complejidad inicial al crear múltiples apps Django. **[Mitigation]**: A largo plazo facilita el mantenimiento y añadir nuevas funcionalidades sin afectar código existente.

- **[Risk]**: Complejidad en el matching categoría + código postal si crecen muchos registros. **[Mitigation]**: Usar pg_trgm para búsquedas fuzzy y optimizar índices.

- **[Risk]**: Cumplimiento LFPDPPP podría requerir encriptación adicional. **[Mitigation]**: Seguir guías del proyecto y revisar cada que se manejen datos sensibles.

- **[Risk]**: Frontend y backend deben mantener sincronización de endpoints. **[Mitigation]**: Generar documentación OpenAPI drf-spectacular y mantener contrato en sync.

## Open Questions

- Definir política exacta de contraofertas (límite máximo por postulación).
- Definir políticas de retención de documentos de verificación INE/RFC.
- Decidir si exposición de teléfono en perfil público es opcional o requerido.

---

## Migration Plan

1. Crear apps Django: users, bids, services, ratings, verifications
2. Extender modelo User con campos: email único, teléfono único, rol, estado
3. Crear modelos: Postulacion, Servicio, Calificacion, Verificacion
4. Implementar endpoints DRF para cada capacidad
5. Configurar autenticación JWT + OAuth Google
6. Migrar base de datos: python manage.py makemigrations + migrate
7. Desplegar en entorno de prueba y validar flujos completos

---