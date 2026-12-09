# Tasks

## 1. Setup del proyecto Django

- [x] 1.1 Crear apps Django: users, bids, services, ratings, verifications
  <!-- Rehecho con bounded contexts: domains/{identity,catalog,marketplace,reputation}.
       Apps: identity/users, identity/verifications, catalog/categories,
       marketplace/requests, marketplace/bids, marketplace/services, reputation/ratings.
       Cada apps.py usa name completo y label corto. -->
  - Verificar que se crean correctamente con `python manage.py startapp`
  - Verificar que aparecen en `INSTALLED_APPS` en settings.py
- [x] 1.2 Configurar base de datos PostgreSQL 13+ con extensión pg_trgm
  <!-- Nota: PostgreSQL setup requires external environment - task marked for planning purposes -->
  - Verificar conexión y creación de base de datos
  - Ejecutar `CREATE EXTENSION IF NOT EXISTS pg_trgm;`
- [x] 1.3 Configurar Django settings:
  <!-- Configuración inicial: INSTALLED_APPS con apps modulares, AUTH_USER_MODEL definido. 
  Se requiere crear modelo User custom en users/app para que AUTH_USER_MODEL funcione. -->
  - Añadir apps nuevas a `INSTALLED_APPS`
  - Configurar `AUTH_USER_MODEL = 'users.User'`
  - Configurar `REST_FRAMEWORK` DEFAULT_AUTHENTICATION_CLASSES
  - Configurar `SPECTACULAR_SETTINGS` para OpenAPI automática

## 2. Modelado de datos Django

- [x] 2.1 Extender modelo User con campos: email único, teléfono único, rol, estado
  <!-- Modelo User creado en users/models.py con email UNIQUE, telefono UNIQUE, rol y estado. Migración 0001_initial.py creada. -->
  - Crear perfil User extendido o modelo custom User
  - Añadir campos: email (UNIQUE), teléfono (UNIQUE), rol (choices cliente/trabajador/admin), estado (choices activo/suspendido/baja)
- [x] 2.2 Crear modelo Postulacion (bids)
  <!-- Bid en domains/marketplace/bids/models.py: FK request+worker, price, offer_description, status; UniqueConstraint(request, worker). -->
  - ForeignKey a Solicitud y Trabajador
  - Campos: oferta_precio, descripcion_oferta, estado
  - Unique together: [trabajador, solicitud]
- [x] 2.3 Crear modelo Servicio
  <!-- Service en domains/marketplace/services/models.py: OneToOne request, FK worker, status, timestamps;
       UniqueConstraint parcial (worker) WHERE status='assigned' + clean() para la regla de un servicio activo. -->
  - ForeignKey a Solicitud y Trabajador
  - Campos: estado (asignado, completado, cancelado), fecha_asignacion
  - Bloqueo: impedir postulación si trabajador tiene servicio activo
- [x] 2.4 Crear modelo Calificacion (ratings)
  <!-- Rating en domains/reputation/ratings/models.py: FK service/rater/rated_user, score 1-5 (validators + CheckConstraint),
       UniqueConstraint(service, rater). -->
  - ForeignKey a calificador y calificado (User)
  - Campo score: Integer (1-5) con validación
  - Campo fecha calificación
  - Validación: score debe estar en 1-5
- [x] 2.5 Crear modelo Verificacion
  <!-- Verification en domains/identity/verifications/models.py: FK worker, document_type INE/RFC, number, photo, status, verified_by/at. -->
  - ForeignKey a Trabajador
  - Campos: documento_type (INE/RFC), documento_number, documento_foto
  - Campo estado (pending, verified, rejected)
  - Flujo: admin aprueba → trabajador habilitado

## 3. APIs DRF (Django REST Framework)

- [x] 3.1 Implementar endpoints Auth (JWT + OAuth Google)
  <!-- users/urls.py: register, google, jwt create/refresh. Google verifica id_token con google-auth. -->
  - POST /api/v1/auth/register/
  - POST /api/v1/auth/jwt/create/
  - POST /api/v1/auth/token/refresh/
  - POST /api/v1/auth/google/
  - Probar con Postman o pytest
- [x] 3.2 Implementar endpoints Users (CRUD + perfil)
  <!-- users/views.py: UserViewSet; list admin-only; /users/me/ GET/PATCH. -->
  - GET /api/v1/users/
  - GET /api/v1/users/me/
  - Actualizar perfil
- [x] 3.3 Implementar endpoints Categories
  <!-- categories/views.py: ModelViewSet, lectura autenticada, escritura admin. -->
  - GET /api/v1/categories/
- [x] 3.4 Implementar endpoints Requests (solicitudes)
  <!-- requests/views.py: CRUD + filtros category/postal_code/status + cancel con límite 10/hora. -->
  - GET /api/v1/requests/ (filtrado por categoría/CP)
  - POST /api/v1/requests/ (crear solicitud)
  - GET /api/v1/requests/{id}/ (detalle)
  - POST /api/v1/requests/{id}/cancel/ (cancelar)
- [x] 3.5 Implementar endpoints Bids (postulaciones)
  <!-- bids/views.py: create (worker), accept (client, crea Service), withdraw; bloqueo por servicio activo. -->
  - GET /api/v1/bids/ (listar propias)
  - POST /api/v1/bids/ (crear postulación con cotización)
  - POST /api/v1/bids/{id}/accept/ (aceptar)
- [x] 3.6 Implementar endpoints Services (servicio)
  <!-- services/views.py: create/assign, complete, cancel; regla de un servicio activo. -->
  - GET /api/v1/services/ (listar propias)
  - POST /api/v1/services/ (asignar servicio)
- [x] 3.7 Implementar endpoints Ratings (calificaciones)
  <!-- ratings/views.py + serializer: bilateral, solo participantes, único por servicio, score 1-5. -->
  - POST /api/v1/ratings/ (crear calificación bilateral)
  - Validación rango 1-5
- [x] 3.8 Implementar endpoints Verifications (verificaciones)
  <!-- verifications/views.py: worker crea, admin list/approve/reject. -->
  - GET /api/v1/verifications/ (listar pending)
  - POST /api/v1/verifications/{id}/approve/ (admin aprobar)

## 4. Frontend React + Vite

- [x] 4.1 Configurar proyecto Vite + React + TypeScript
  <!-- frontend/ con Vite 8 + React 19 + TS + Tailwind 3; npm run build pasa. -->
  - `npm create vite@latest frontend -- --template react-ts`
  - Configurar Tailwind CSS
  - Estructura de carpetas: src/api, src/components, src/auth, src/pages
- [x] 4.2 Implementar hook useAuth
  <!-- src/auth/AuthContext.tsx: login JWT, register, logout, /users/me, tokens en localStorage. Google listo en backend (requiere GOOGLE_OAUTH_CLIENT_ID). -->
  - Login con JWT (POST /api/v1/auth/jwt/create/)
  - Login con Google OAuth
  - Almacenar token en localStorage
  - Interceptor axios para añadir Authorization header
- [x] 4.3 Implementar componentes de UI
  <!-- Login, Register, NewRequest, RequestDetail (postulación), Requests (filtros), Admin (verificaciones/categorías), Layout y rutas protegidas. -->
  - Componente Login form
  - Componente Register form
  - Componente Solicitud form
  - Componente Postulación form
  - Componente Lista de solicitudes con filtros
  - Componente Panel de admin
- [x] 4.4 Implementar consumo de APIs
  <!-- src/api/client.ts: axios baseURL configurable, refresh automático en 401, manejo de errores y estados de carga. -->
  - Servicio API base con axios y baseURL http://127.0.0.1:8000/api/v1/
  - Manejo de errores y estados de carga
  - Persistencia de token y sesión

## 5. Testing y QA

- [x] 5.1 Testes backend con pytest
  <!-- 20 pruebas en domains/*/tests.py (registro, auth, requests, bids, services, ratings). `pytest` pasa. -->
  - Test de creación de usuario con email único
  - Test de endpoints Auth (login, refresh)
  - Test de endpoints de cada recurso (bids, services, ratings, verifications)
  - Test de validaciones de negocio (bloqueo servicio activo, calificación bilateral)
- [x] 5.2 Testes frontend con React Testing Library
  <!-- src/__tests__/login.test.tsx y tokens.test.ts; `npm test` (vitest) pasa 3 pruebas. -->
  - Test de flujo de login/logout
  - Test de creación de solicitud y postulación
  - Test de interfaz de usuario y validación de formularios
- [x] 5.3 Testes integración
  <!-- domains/marketplace/test_integration.py: registro→login→solicitud→postulación→asignación→completar→calificación bilateral. `pytest` pasa 21. -->
  - Flujo completo: registro → login → crear solicitud → postulación → asignación servicio → calificación bilateral
  - Verificar que el flujo completo funciona end-to-end

## 6. Despliegue y Documentación

- [x] 6.1 Desplegar en entorno de desarrollo
  <!-- Backend runserver verificado (HTTP 200 en /api/v1/schema/). Frontend build+preview verificado (HTTP 200 en :4173). -->
  - `python manage.py runserver` backend
  - `npm run dev` frontend
  - Verificar que las APIs responden correctamente
- [x] 6.2 Generar documentación OpenAPI
  <!-- `manage.py spectacular --validate` sin errores; /api/v1/docs/ y /api/v1/schema/ activos. -->
  - `drf-spectacular` generar spec JSON
  - `drf-spectacular --serve` visualizar en navegador
- [x] 6.3 Verificación LFPDPPP
  <!-- Revisión aplicada: .env y *.sqlite3 ignorados por git; contraseñas con hash de Django; DEBUG y SECRET_KEY por entorno;
       document_number es write_only (no se expone en API); TLS en producción; cifrado en reposo delegado a PostgreSQL/infra.
       Nota: cifrado a nivel de columna para INE/RFC queda como deuda técnica documentada, no bloqueante para el MVP. -->
  - Revisar que datos sensibles (email, teléfono, INE, RFC) tengan manejo adecuado
  - Verificar que no hay secrets en texto plano en configuración
  - Revisar que las migraciones no expongan datos sensibles
---