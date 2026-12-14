# user-onboarding Specification

## Purpose

Define la primera experiencia posterior al acceso: detectar un perfil incompleto, completar rol, nombre y telefono en pasos guiados, y habilitar la entrada normal al sistema al finalizar.

## Requirements

### Requirement: Perfil incompleto al primer acceso
El sistema SHALL considerar incompleto un perfil cuya finalizacion de onboarding no este registrada, y lo derivara al onboarding tras autenticarse.

#### Scenario: Usuario nuevo con Google desde el login
- **WHEN** una persona entra por primera vez con Google desde la pantalla de login
- **THEN** el sistema la lleva al onboarding en lugar de `/requests`, aunque su rol provisional sea `cliente`

#### Scenario: Usuario existente ya migrado
- **WHEN** una cuenta creada antes de esta funcionalidad inicia sesion
- **THEN** el sistema no la deriva al onboarding y entra directo a `/requests`

### Requirement: Completado del onboarding
El sistema SHALL permitir completar el perfil confirmando rol `cliente` o `trabajador`, nombre y telefono requerido en formato canonico unico, y registrar el momento de finalizacion.

#### Scenario: Completado valido
- **WHEN** el usuario confirma su rol, escribe su nombre y un telefono valido no registrado
- **THEN** el sistema guarda los datos, marca el perfil como completado y habilita la entrada normal al sistema

#### Scenario: Telefono duplicado con otro formato
- **WHEN** el usuario envia un telefono que ya pertenece a otra cuenta bajo un formato equivalente
- **THEN** el sistema rechaza la finalizacion con un error de validacion, sin modificar la cuenta ni revelar al titular

#### Scenario: Rol invalido
- **WHEN** el usuario intenta finalizar con un rol distinto de `cliente` o `trabajador`
- **THEN** el sistema rechaza la solicitud y el perfil permanece incompleto

### Requirement: Gate de onboarding
El sistema SHALL impedir que una sesion autenticada con perfil incompleto use las pantallas normales del sistema y la derivara siempre al onboarding.

#### Scenario: Navegacion directa a solicitudes
- **WHEN** un usuario con perfil incompleto abre `/requests` directamente
- **THEN** el sistema lo redirige al onboarding hasta completar su perfil

#### Scenario: Sesion ya completada
- **WHEN** un usuario con perfil completado abre cualquier pantalla protegida
- **THEN** el sistema permite la navegacion normal sin volver a preguntar sus datos

### Requirement: Finalizacion con loader de marca
Al confirmar el onboarding, el sistema SHALL mostrar el loader de marca con el mensaje de creacion de perfil mientras el proceso esta en curso y respetara la preferencia de movimiento reducido.

#### Scenario: Confirmacion en curso
- **WHEN** el usuario confirma sus datos de onboarding
- **THEN** se ve el loader con el logo animado y el texto de creacion de perfil hasta que el sistema responde

#### Scenario: Movimiento reducido
- **WHEN** el usuario tiene activada la preferencia de movimiento reducido
- **THEN** el loader se muestra estatico sin perder el mensaje de estado

### Requirement: Salida y reanudacion del onboarding
El sistema SHALL permitir salir del onboarding en cualquier paso (cerrando sesion) y reanudarlo despues con el progreso ya guardado, sin perder el rol elegido al avanzar.

#### Scenario: Salir a la mitad
- **WHEN** un usuario autenticado con perfil incompleto usa la salida del onboarding, tambien en movil
- **THEN** su sesion se cierra y puede volver cuando quiera

#### Scenario: Reanudar con progreso
- **WHEN** el usuario vuelve e inicia sesion con el onboarding incompleto
- **THEN** el sistema lo deriva al onboarding con el rol que habia guardado al avanzar

### Requirement: Bloqueo de negocio hasta completar el perfil
El sistema SHALL impedir por backend las operaciones de negocio a perfiles con onboarding incompleto, permit solo el acceso necesario para completar el perfil o enviar verificaciones propias.

#### Scenario: Crear una solicitud sin onboarding
- **WHEN** un usuario con perfil incompleto intenta crear una solicitud por API
- **THEN** el sistema responde con un error claro de completar el onboarding y no crea nada

#### Scenario: Postularse sin onboarding
- **WHEN** un usuario con perfil incompleto intenta enviar una postulacion por API
- **THEN** el sistema responde con un error claro de completar el onboarding y no registra la postulacion

#### Scenario: Rol provisional sin permisos de negocio
- **WHEN** una cuenta nueva de Google aun no confirma su rol en el onboarding
- **THEN** ese rol provisional no le permite operar como cliente ni como trabajador hasta finalizar

### Requirement: Documentos opcionales del trabajador en el onboarding
El sistema SHALL ofrecer al trabajador enviar su documento en el onboarding sin exigirlo para entrar: puede omitirlo y explorar solicitudes, pero postularse requiere la verificacion aprobada.

#### Scenario: Omitir documentos y entrar
- **WHEN** un trabajador finaliza el onboarding sin enviar documentos
- **THEN** el sistema lo deja entrar a ver solicitudes y su completitud refleja los documentos pendientes

#### Scenario: Enviar documentos en el onboarding
- **WHEN** un trabajador envia tipo, numero y foto de su documento desde el onboarding
- **THEN** los documentos quedan registrados para revision administrativa sin bloquear su entrada
