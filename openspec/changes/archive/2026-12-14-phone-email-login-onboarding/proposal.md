# Proposal

## Why

Hoy el telefono se puede registrar pero no sirve para iniciar sesion, y un usuario que entra por primera vez con Google queda como `cliente` sin que nadie le pregunte su rol ni complete su perfil. Antes de sumar mas usuarios, el acceso normal debe aceptar email **o** telefono con contrasena, con errores genericos que no revelen que credencial fallo, proteccion contra fuerza bruta, y un onboarding de primer acceso que complete rol, nombre y telefono con su loader de marca.

Revision posterior a la exploracion del sistema: el trabajador pierde visibilidad de su solicitud cuando se asigna, el rol del usuario no se muestra de forma permanente, los duplicados de registro terminan en un error desconocido en vez de derivar al login, el onboarding no permite salir y reanudar con seguridad, y un trabajador puede postularse sin haber completado documentos ni verificacion.

## What Changes

- Login normal con identificador **email o telefono** + contrasena (misma contrasena); el telefono se normaliza a formato canonico unico (Mexico) al guardarlo, para que el mismo numero no pueda duplicarse variando el formato.
- **BREAKING**: el telefono pasa a ser requerido para completar el registro/onboarding (hoy es opcional). Los clientes API que registren sin telefono deben enviarlo.
- Errores de autenticacion genericos: el sistema nunca distingue si fallo el identificador, la contrasena o no existe la cuenta ("Credenciales invalidas."), en backend y frontend.
- Proteccion contra fuerza bruta en los endpoints de acceso (throttling por IP e identificador) y verificacion de `email_verified` en el login de Google, manteniendo la regla de acceso solo via ORM (sin SQL crudo) contra inyeccion.
- Confirmacion de contrasenas hasheadas: el sistema almacena solo el hash (PBKDF2 de Django via `set_password`), nunca texto plano, y nunca devuelve ni registra contrasenas.
- Onboarding de primer acceso: gate posterior a la autenticacion cuando el perfil esta incompleto. Pregunta/confirma rol (`cliente`/`trabajador`), nombre y telefono; al finalizar muestra el loader de marca "Creando tu perfil..." y entra a `/requests`. Incluye campo `onboarding_completed_at`; las cuentas existentes se marcan completadas en la migracion para no bloquearlas.
- Visibilidad por rol en solicitudes: el cliente ve las suyas; el trabajador ve las publicaciones disponibles de clientes y aquellas en las que participo (postulacion o servicio asignado) en cualquier estado; el administrador ve todas.
- Rol siempre visible en la interfaz autenticada (badge en el header, tambien en movil); mientras el perfil este incompleto el badge indica ese estado en lugar de un rol provisional.
- Registro duplicado informativo: si el email o el telefono ya existen, el sistema dice claramente que la cuenta ya existe y deriva automaticamente al login con el identificador precargado (el error de login sigue siendo generico).
- Salida y reanudacion del onboarding: el usuario puede salir en cualquier paso y volver sin perder el progreso (el rol se guarda al avanzar); sin onboarding completado no tiene rol operativo ni puede usar las funciones del negocio, tampoco via API.
- Documentos del trabajador en el onboarding como paso opcional (puede omitirlo y explorar solicitudes), con porcentaje de completitud del perfil visible (100% = rol, nombre y telefono, mas documento enviado y verificacion aprobada para trabajadores); postularse exige verificacion aprobada.
- Sin proveedores nuevos de SMS/OTP en esta fase: el telefono + contrasena no requiere infraestructura externa ni costo por mensaje.

## Capabilities

### New Capabilities
- `user-onboarding`: primera experiencia posterior al acceso — determinar si el perfil esta completo, completar rol/nombre/telefono en pasos, finalizar con el loader de marca y habilitar la entrada normal al sistema.

### Modified Capabilities
- `auth-experience`: el login acepta email o telefono, los errores de acceso son genericos sin filtracion de causa, y el primer acceso deriva al onboarding con su loader de finalizacion.
- `users`: la autenticacion por credenciales acepta email o telefono normalizado, el telefono registrado es requerido y canonico, las contrasenas se almacenan hasheadas, y los endpoints de acceso tienen proteccion contra fuerza bruta.
- `requests`: la visibilidad de solicitudes depende del rol, incluida la participacion del trabajador en solicitudes ya asignadas o cerradas.
- `bids`: postularse exige que el trabajador tenga su verificacion de identidad aprobada.
- `app-visual-system`: el rol del usuario autenticado (o su estado de perfil incompleto) es visible de forma permanente en el header, en escritorio y movil.

## Impact

- **Backend**: `domains/identity/users` (modelo, serializers, vistas de token/registro/Google y endpoint de finalizacion de onboarding), migracion de `onboarding_completed_at` + backfill, `config/settings.py` (throttling DRF), permiso de gate de onboarding, queryset de visibilidad de solicitudes, gate de verificacion en postulaciones y porcentaje de completitud en el serializer, tests de identidad/marketplace.
- **Frontend**: `auth/AuthContext`, paginas de login y registro (identificador email-o-telefono, telefono requerido, duplicados que derivan al login precargado), nueva pagina/ruta de onboarding con gate en rutas protegidas, badge de rol en `Layout`, paso opcional de documentos y porcentaje en perfil, reutilizacion de `BrandedLoader`, tipos `User`.
- **APIs**: login acepta `identifier` (y mantiene compatibilidad con `email`); registro exige `telefono`; nuevo endpoint de completado de onboarding; respuestas de error de acceso genericas.
- **Dependencias**: ninguna nueva. Sin proveedor SMS/OTP, sin Firebase, sin paquetes nuevos (throttling y hashing ya vienen con Django/DRF).
- **Datos**: usuarios existentes conservan acceso; su onboarding se marca completado por migracion y el telefono existente se normaliza antes de aplicar la unicidad canonica.
