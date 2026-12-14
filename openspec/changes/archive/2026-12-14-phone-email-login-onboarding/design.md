# Design

## Context

El acceso actual usa SimpleJWT con `USERNAME_FIELD = "email"`; el registro normal ya pide rol antes de crear la cuenta y telefono opcional; Google desde `/login` crea cuentas nuevas con rol `cliente` por defecto y el frontend descarta la bandera `created` del backend. No existe estado de onboarding, ni throttling en `settings`, y no hay SQL crudo en el backend (todo ORM). Ya existen `BrandedLoader`, `busyLabel` en `AuthContext` y `StepProgress`, reutilizables para la finalizacion.

Revision posterior: el queryset de solicitudes del trabajador solo incluye `pending`/`active`, por lo que al asignarse una solicitud desaparece de su detalle; el rol solo se usa para mostrar/ocultar acciones y nunca se muestra al usuario; el registro responde el error de campo generico de DRF y el frontend lo muestra como error desconocido; el gate de D4 era solo de frontend, asi que un perfil incompleto podia operar por API directa y en movil no tenia salida (la nav inferior no ofrece cerrar sesion); y `BidViewSet.perform_create` no exige verificacion aprobada, solo el rol de trabajador.

## Goals / Non-Goals

**Goals:**

- Login con email o telefono normalizado + contrasena, compatible con clientes que ya envian `email`.
- Telefono canonico unico (Mexico) aplicado al registrar, editar perfil y completar onboarding.
- Errores de acceso genericos y throttling anti fuerza bruta en login, registro y Google.
- Onboarding de primer acceso con gate de navegacion, endpoint de finalizacion y loader de marca, sin bloquear cuentas existentes.
- Gate tambien en backend: sin onboarding completado no se opera el negocio por API, con lista blanca minima (auth, perfil propio, onboarding y verificaciones propias).
- Rol siempre visible en el header; perfil incompleto y porcentaje de completitud visibles para guiar al usuario.
- Trabajador puede explorar sin documentos, pero postularse exige verificacion aprobada.

**Non-Goals:**

- OTP por SMS / login sin contrasena, recuperacion de contrasena o cambio de contrasena.
- Campos de oficio/categorias y CP de zona del trabajador (fase de matching).
- Exigir documentos o verificacion aprobada para *entrar* al sistema tras el onboarding base (solo se exige para postularse).
- Cambiar el almacenamiento de tokens en `localStorage` ni migrar el login de Google a otro proveedor.

## Decisions

### D1. Identificador email-o-telefono en un serializer de token propio

Se crea un serializer de obtencion de tokens que acepta `identifier` (con alias de compatibilidad `email`) y `password`. Si el identificador contiene `@` se busca por email normalizado; si no, se normaliza como telefono y se busca por ese valor exacto. La verificacion de contrasena se delega en el backend de autenticacion de Django (`authenticate` + `check_password`, hash PBKDF2), y las respuestas de exito reutilizan `RefreshToken.for_user`. Identificador desconocido, contrasena incorrecta o cuenta inactiva (`is_active=False` o `estado != activo`) devuelven el mismo `401` con detalle generico.

Alternativas: (a) subir el telefono a `USERNAME_FIELD` — rompe el login historico por email y obliga migracion de identidad; (b) dos endpoints separados — duplica superficie de abuso y mensajes. La opcion elegida mantiene un solo endpoint y compatibilidad.

### D2. Normalizacion canonica de telefono en un solo lugar

Una funcion utilitaria normaliza (sin espacios, guiones, parentesis ni puntos): 10 digitos → `+52XXXXXXXXXX`; 12 digitos iniciando en `52` → `+52…`; con `+` inicial se conserva. Valida 10 digitos nacionales despues del prefijo. Se aplica en registro, perfil y onboarding antes de persistir, de modo que el `unique` de BD compara siempre la forma canonica.

Alternativa: guardar tal cual y comparar variantes al entrar — fragil y con duplicados reales. Tambien se descarta E.164 internacional generico: el mercado de esta fase es Mexico.

### D3. Onboarding como campo explicito + endpoint de finalizacion

Se agrega `onboarding_completed_at` (nullable) a `usr_users`. La migracion lo marca completado en cuentas existentes (con `timezone.now()`) y normaliza telefonos previos: si la normalizacion produce colision, la fila mas antigua conserva el numero y las demas quedan `null` (sin registrar numeros en logs). Nuevo endpoint `POST /users/me/onboarding/` que valida rol (`cliente`/`trabajador`), nombre y telefono canonico unico (excluyendo al propio usuario), guarda y fija la marca de finalizacion; si ya estaba completado, no permite cambiar el rol por esta via. El serializer de usuario expone la marca como solo lectura y el `rol` solo es editable por administradores (ya endurecido).

Alternativa: calcular completitud de campos vacios — ambigua (Google ya trae nombre; el telefono omitido a proposito quedaria como bloqueo permanente sin intencion explicita).

### D4. Gate de onboarding en frontend **y** backend (D4 original superada)

La primera version de esta decision dejo el gate solo en frontend; la revision detecto que un perfil incompleto podia seguir operando por API (y crear negocio con un rol provisional). Ahora hay dos capas:

- **Frontend**: `ProtectedRoute` y rutas public-only redirijen a `/onboarding` cuando hay sesion con `onboarding_completed_at` nulo; la ruta `/onboarding` usa su propia guarda (incompleto entra, completado va a `/requests`). La pagina reutiliza `AuthShell` + `StepProgress` y al confirmar monta `BrandedLoader` con “Creando tu perfil” mientras hace el `POST`, luego `refreshUser()` y navegacion a `/requests`.
- **Backend**: un permiso DRF compartido deniega con `403` (detalle claro de terminar el onboarding) a perfiles incompletos en los viewsets de negocio (solicitudes, postulaciones, servicios, calificaciones). Lista blanca mientras esta incompleto: endpoints de auth (token/registro/Google/refresh), `GET/PATCH /users/me/`, `POST /users/me/onboarding/` y crear/listar verificaciones propias (para poder adjuntar documentos antes de completar). El rol guardado antes de completar es provisional: no otorga permisos de negocio.

Alternativa anterior (solo frontend) queda descartada por evadible y por atrapar al usuario movil sin salida; el bloqueo backend se acota con la whitelist para no romper el propio flujo de onboarding ni la exploracion posterior del trabajador.

### D5. Throttling de acceso por alcance e identificador

Se define un throttle con ambito `auth` aplicado a login, registro y Google, con clave cache derivada de IP + hash del identificador normalizado (nunca el identificador en claro en la clave). Tasas iniciales: login/Google 10/min y registro 5/hora por ese alcance; al exceder, `429` generico. Queda documentado que el cache por defecto es en memoria por proceso.

Alternativa: solo limitar por IP — castiga redes compartidas (NAT de escuelas/colonias) y no frena ataques distribuidos contra una cuenta; solo por cuenta — permite enumerar y bloquear a terceros. La combinacion IP+identificador es el balance de esta fase.

### D6. Google: exigir email verificado y reutilizar el alta existente

`GoogleLoginView` rechazara con el mismo error generico si `email_verified` no es verdadero, ademas de la verificacion de firma/audiencia ya existente. Se mantiene `get_or_create` por email (incluida la vinculacion con una cuenta previa de contrasena, porque Google ya probo posesion del correo) y se conserva el `rol` enviado desde registro; desde login el rol provisional deja de ser decision final porque el gate de onboarding lo confirma.

### D7. Sin SQL crudo como regla de seguridad verificable

Todo acceso nuevo usa ORM con parametros (filtros por email/telefono normalizados). Se agrega una prueba de regresion con identificador tipo inyeccion esperando el error generico, para fijar el comportamiento ante CWE-89 aunque el riesgo actual sea bajo.

### D8. Visibilidad de solicitudes por rol y participacion

El queryset de solicitudes se define por rol: cliente solo las propias; administrador todas; trabajador las de clientes en `pending`/`active` **mas** aquellas donde tiene postulacion o un servicio asignado (en cualquier estado, con `distinct`). La misma regla aplica a listado y detalle, de modo que el trabajador no pierda su solicitud al asignarsele el servicio.

### D9. Salida y reanudacion del onboarding

La pagina de onboarding ofrece siempre “Salir y continuar despues” (logout con su loader) y no atrapa al usuario movil. El endpoint acepta guardado parcial: al avanzar del paso de rol persiste el rol elegido sin completar el perfil; al volver, el frontend precarga rol/datos ya guardados. Completar exige rol + nombre + telefono validos en la confirmacion final. Lo tecleado en el paso actual sin avanzar puede perderse al salir (aceptado en esta fase).

### D10. Duplicados de registro informativos, login generico

Se separan dos comportamientos que antes se confundian: en **login** todo fallo sigue siendo el mismo error generico (anti-enumeracion, D1/D5); en **registro** el backend responde mensajes claros por campo cuando email o telefono canonical ya existen, y el frontend muestra el motivo y deriva automaticamente a `/login` con el identificador precargado y un aviso visible. No se revela ningun dato del titular, solo la existencia del identificador que el propio visitante acaba de enviar.

### D11. Porcentaje de completitud del perfil (servidor)

`UserSerializer` expone `profile_completion_percent` (0–100) y `profile_pending_items` calculados en servidor sobre una lista verificable por rol: cliente `[onboarding, nombre, telefono]`; trabajador `[onboarding, nombre, telefono, documento_enviado, verificacion_aprobada]`. `onboarding` = marca de finalizacion registrada; `nombre` = `first_name` y `last_name` no vacios; `documento_enviado` = existe verificacion propia; `verificacion_aprobada` = existe verificacion `verified`. Cada item pesa igual dentro de su rol (trabajador que omite documentos queda en 60% tras el onboarding). El porcentaje es una guia de progreso: el gate de negocio de postulacion es la verificacion aprobada, no el numero.

### D12. Documentos opcionales del trabajador dentro del onboarding

Para rol `trabajador` el onboarding suma un paso final opcional de documentos (tipo, numero y foto) con dos salidas: *Enviar y finalizar* (primero crea la verificacion, luego completa el onboarding) u *Omitir por ahora* (finaliza el onboarding base y puede explorar solicitudes). El alta de documentos permanece disponible despues en el perfil. Postularse exige verificacion `verified` (D11), exigido en `BidViewSet.perform_create` con error 403 claro que enlaza /explica el paso faltante; ver solicitudes no lo exige.

## Risks / Trade-offs

- [Colisiones al normalizar telefonos legacy] → Migracion determinista por antiguedad de cuenta; las colisionadas quedan `null` y pueden reclamar su numero en el perfil/onboarding. Nunca se registran numeros en logs.
- [Errores genericos dificultan soporte] → Se pedira “codigo generico” en logs internos y se documenta que soporte no confirma existencia de cuentas por telefono/correo.
- [Throttle en memoria no comparte estado entre procesos] → Aceptado en esta fase (un solo proceso de desarrollo); Redis queda como mejora futura sin cambio de contrato.
- [Gate solo de frontend evadible por API directa] → Resuelto en la revision: permiso backend con whitelist minima (D4); el riesgo residual es que una ruta nueva de negocio no incluya el permiso, por lo que cada viewset nuevo debe declararlo explicitamente.
- [Cuenta creada por Google sin contrasena usable] → No podra usar login con contrasena hasta que exista recuperacion de contrasena (fase separada); Google sigue funcionando.
- [Telefono requerido endurece el registro] → Es el cambio **BREAKING** declarado: registro y onboarding exigen telefono; el frontend se actualiza en el mismo cambio.

## Migration Plan

1. Backend primero: modelo + migracion (campo nullable, backfill de completados y normalizacion de telefonos), serializer/token, onboarding endpoint, throttling y verificacion de Google. Mantener alias `email` en login para rollback del frontend anterior.
2. Verificar conteos de la migracion (normalizados, colisiones a `null`) contra la BD antes de desplegar frontend.
3. Frontend despues: identificador email-o-telefono, telefono requerido en registro, pagina y gate de onboarding, loader de finalizacion.
4. Rollback: revertir codigo; si se revierte la migracion, solo se pierde la marca de completitud (los telefonos canonicos siguen siendo validos para el codigo anterior). El frontend viejo sigue entrando por `email` gracias al alias.
5. Revision (tokens de esta actualizacion): aplicar primero el backend (visibilidad D8, gate D4, parcial D9, duplicados D10, porcentaje D11 y gate de postulacion D12) y despues el frontend (badge, redirect por duplicado, salida/documentos en onboarding y % en perfil), reabriendo solo las tareas nuevas de la seccion 7 en adelante de `tasks.md`.
