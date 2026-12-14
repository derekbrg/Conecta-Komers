# Tasks

## 1. Modelo, normalizacion y migracion del telefono

- [x] 1.1 Crear la utilidad unica de normalizacion canonica de telefono MX (+52, 10 digitos) y aplicarla en registro/perfil; verificar con tests unitarios de variantes de formato y numeros invalidos.
- [x] 1.2 Agregar `onboarding_completed_at` a `usr_users` con migracion que marca completadas a las cuentas existentes y normaliza telefonos previos resolviendo colisiones por antiguedad (sin registrar numeros); verificar con `migrate` sobre BD de prueba y conteo de filas afectadas sin exponer datos.
- [x] 1.3 Hacer `telefono` requerido y canonico en los serializers de registro y usuario; verificar con tests de registro sin telefono y de duplicado bajo formato equivalente (400, sin crear cuenta).

## 2. Acceso seguro (identificador, errores genericos, throttle, Google, hash)

- [x] 2.1 Implementar el serializer/view de token con `identifier` (alias compatible `email`) que resuelve por email o telefono canonico y responde `401` generico unico ante desconocido/contrasena incorrecta/cuenta inactiva; verificar con tests de login por email, por telefono, credenciales malas, identificador inexistente y patron tipo inyeccion tratado como literal.
- [x] 2.2 Aplicar throttling con ambito `auth` (IP + hash del identificador) en login, registro y Google con respuesta `429` generica al exceder; verificar con test de intentos repetidos que se limita sin revelar existencia de cuenta.
- [x] 2.3 Exigir `email_verified` en el `id_token` de Google y unificar el error de acceso invalido al generico; verificar con tests mockeando claims verificados (200) y no verificados (401 sin crear cuenta).
- [x] 2.4 Fijar por test que la contrasena se guarda hasheada y verificable, y que ninguna respuesta de usuario/registro expone el campo password; verificar corriendo la suite de identidad.

## 3. Endpoint de finalizacion de onboarding

- [x] 3.1 Crear el serializer y la accion `POST /users/me/onboarding/` que valida rol `cliente`/`trabajador`, nombre y telefono canonico unico (excluyendo al propio usuario), rechaza duplicados sin revelar al titular y no permite cambiar el rol si el perfil ya estaba completado; verificar con tests de completado valido, telefono duplicado y rol invalido.
- [x] 3.2 Exponer `onboarding_completed_at` en el serializer de usuario y verificar con test de `/users/me/` (incluido para cuenta completada y para cuenta existente migrada).

## 4. Frontend: acceso con email-o-telefono

- [x] 4.1 Cambiar `AuthContext.login` a `identifier` y el campo de login a “Email o telefono” con error generico unico ante cualquier fallo de acceso (manteniendo el loader de boton con logo); verificar con el test de login actualizado (envio por email y por telefono, mensaje generico).
- [x] 4.2 Hacer el telefono requerido en el paso 2 del registro con hint de formato canonico; verificar con tests de registro y build.

## 5. Frontend: onboarding y gate

- [x] 5.1 Crear `OnboardingPage` en 2 pasos (`StepProgress`: rol → datos) con AuthShell, validaciones por paso, `BrandedLoader` “Creando tu perfil…” durante el envio, `POST` de finalizacion, `refreshUser()` y navegacion a `/requests`; verificar con test que usa promesa pendiente para ver el loader y que al resolver llama al endpoint y entra al sistema.
- [x] 5.2 Aplicar el gate: rutas protegidas redirigen a `/onboarding` si el perfil esta incompleto, rutas publicas mandan a quien ya completo a `/requests`, y `/onboarding` no entra en bucle con ninguno de los dos casos; verificar con tests de guardas (incompleto → onboarding, completo → sistema) y build.

## 6. Integracion y regresion

- [x] 6.1 Correr suites completas de backend (identidad + marketplace) y frontend, build de produccion y lint de archivos tocados; verificar cero fallos nuevos.
- [x] 6.2 Checklist manual E2E sobre PostgreSQL local: registro con telefono → login solo con telefono; contrasena incorrecta con mensaje generico; usuario nuevo de Google → onboarding → loader → `/requests`; usuario existente → entra directo sin onboarding; repetir acceso hasta el limite de throttle y observar el `429` generico.

## 7. Revision backend: visibilidad, gate, duplicados, porcentaje y verificacion

- [x] 7.1 Corregir la visibilidad de solicitudes por rol y participacion (trabajador: disponibles + propias participadas en cualquier estado, con `distinct`) en listado y detalle; verificar con tests de cliente/trabajador participante/trabajador ajeno/admin.
- [x] 7.2 Aplicar el permiso de gate backend: perfiles con onboarding incompleto solo acceden a auth, `/users/me/`, onboarding y verificaciones propias (403 claro en negocio, incluido `POST /bids/` y creacion de solicitudes); verificar con tests de bloqueo por API y de whitelist.
- [x] 7.3 Permitir guardado parcial en `POST /users/me/onboarding/` (persiste rol/datos validos sin completar hasta cumplir todo) y mantener que completar exige rol + nombre + telefono; verificar con tests de progreso guardado sin completar y completado final.
- [x] 7.4 Mensajes claros de duplicado en registro para email y telefono canonico existente (400 por campo, sin filtrar datos del titular); verificar con tests de ambos duplicados.
- [x] 7.5 Calcular en `UserSerializer` el `profile_completion_percent` y los rubros pendientes por rol y exigir verificacion `verified` para crear postulaciones (403 claro si falta, sin tocar la lectura de solicitudes); verificar con tests de porcentaje por rol y de postulacion bloqueada/permitida.

## 8. Revision frontend: badge de rol, duplicados, onboarding v2 y perfil

- [x] 8.1 Mostrar el badge de rol en el header (`Layout`, escritorio y movil; “Perfil incompleto” si aplica) junto al avatar; verificar con test de layout/sesion y build a 390px.
- [x] 8.2 En registro, ante duplicado de email/telefono mostrar el motivo y redirigir automaticamente a `/login` con el identificador precargado y aviso visible (el login conserva error generico); verificar con tests de registro y login precargado.
- [x] 8.3 En onboarding: boton visible de salir en todos los pasos (tambien movil), guardado del rol al avanzar con reanudacion, y paso opcional de documentos para trabajador (enviar u omitir y finalizar); verificar con test de salida/reanudacion y de omitir documentos.
- [x] 8.4 Mostrar en `ProfilePage` la barra de porcentaje con rubros pendientes por rol, actualizada tras guardar/editar y tras aprobar verificacion; verificar con test de perfil (cliente 100%, trabajador sin documentos <100%).

## 9. Integracion de la revision

- [x] 9.1 Correr suites completas de backend (identidad, marketplace, reputacion, catalogo) y frontend, build de produccion y lint de archivos tocados por la revision; verificar cero fallos nuevos.
- [x] 9.2 Checklist E2E de la revision sobre PostgreSQL: trabajador ve disponibles y luego su asignada; incompleto recibe 403 por API y sale/reanuda en movil; registro duplicado deriva al login precargado; trabajador sin verificar no puede postularse y verificado si; % visible y correcto en perfil.
