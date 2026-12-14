# users Specification

## Purpose

Autenticacion, registro y perfiles de usuario de Conecta Komers, incluyendo roles y estado de la cuenta.

## Requirements

### Requirement: Registro con email y telefono unicos
El sistema SHALL registrar usuarios con un email unico y un telefono requerido, guardado en formato canonico unico, rechazando duplicados aun si el telefono llega en un formato equivalente.

#### Scenario: Registro exitoso
- **WHEN** un visitante envia email y telefono no registrados
- **THEN** el sistema crea la cuenta con estado activo y devuelve tokens JWT

#### Scenario: Email duplicado
- **WHEN** un visitante intenta registrarse con un email ya existente
- **THEN** el sistema devuelve error 400 informando que ese correo ya esta registrado, sin crear la cuenta

#### Scenario: Telefono duplicado en otro formato
- **WHEN** un visitante envia una variante con espacios, guiones o prefijo pais de un telefono ya registrado
- **THEN** el sistema devuelve error 400 informando que ese numero ya esta registrado, sin crear la duplicada

#### Scenario: Registro sin telefono
- **WHEN** un visitante envia el registro sin telefono
- **THEN** el sistema rechaza el alta por campo requerido

### Requirement: Autenticacion JWT con refresh y OAuth Google
El sistema SHALL emitir tokens JWT de acceso y refresco, permitir iniciar sesion con email o telefono mas contrasena, y permitir iniciar sesion con Google mediante id_token solo si el correo viene verificado por Google.

#### Scenario: Login con email y contrasena
- **WHEN** un usuario envia credenciales validas al endpoint de tokens
- **THEN** el sistema devuelve access y refresh tokens

#### Scenario: Login con telefono y contrasena
- **WHEN** un usuario envia su telefono registrado y su contrasena al endpoint de tokens
- **THEN** el sistema devuelve access y refresh tokens equivalentes a los del login con email

#### Scenario: Login con Google
- **WHEN** un usuario envia un id_token valido de Google con email verificado
- **THEN** el sistema crea o recupera la cuenta y devuelve tokens JWT

#### Scenario: Login con Google y email no verificado
- **WHEN** el id_token de Google no declara el email como verificado
- **THEN** el sistema rechaza el acceso sin crear cuenta ni entregar tokens

### Requirement: Roles de usuario
El sistema SHALL asignar a cada usuario uno de los roles cliente, trabajador o administrador, y SHALL restringir el acceso segun ese rol.

#### Scenario: Acceso denegado por rol
- **WHEN** un usuario intenta una operacion no permitida para su rol
- **THEN** el sistema devuelve error 403

#### Scenario: Registro como administrador bloqueado
- **WHEN** un visitante intenta registrarse con rol admin
- **THEN** el sistema rechaza la solicitud

### Requirement: Estado de la cuenta
El sistema SHALL mantener el estado del usuario en uno de los valores activo, suspendido o baja.

#### Scenario: Estado valido
- **WHEN** se consulta el perfil de un usuario
- **THEN** el sistema devuelve un estado dentro de los valores permitidos

### Requirement: Consulta y actualizacion del perfil propio
El sistema SHALL permitir que un usuario autenticado consulte y actualice su propio perfil.

#### Scenario: Perfil actual
- **WHEN** un usuario autenticado consulta el endpoint de perfil
- **THEN** el sistema devuelve sus datos sin exponer contrasenas

#### Scenario: Listado restringido a administradores
- **WHEN** un usuario no administrador solicita el listado completo de usuarios
- **THEN** el sistema devuelve error 403

### Requirement: Errores de autenticacion sin enumeracion
El sistema SHALL responder los fallos de acceso (identificador desconocido, contrasena incorrecta o cuenta inactiva) con el mismo estado y mensaje generico de credenciales invalidas, sin revelar cual fue la causa.

#### Scenario: Identificador inexistente
- **WHEN** el identificador enviado no corresponde a ninguna cuenta
- **THEN** la respuesta es el mismo error generico que una contrasena incorrecta

#### Scenario: Contrasena incorrecta
- **WHEN** el identificador existe pero la contrasena no coincide
- **THEN** la respuesta es el mismo error generico que para un identificador inexistente

### Requirement: Contrasenas almacenadas hasheadas
El sistema SHALL almacenar las contrasenas solo como hash seguro, nunca en texto plano, y nunca devolverlas ni registrarlas en respuestas o logs.

#### Scenario: Registro con contrasena
- **WHEN** una cuenta se crea con contrasena
- **THEN** la base de datos guarda un hash verificable y ninguna respuesta expone el valor original

#### Scenario: Verificacion de contrasena
- **WHEN** un usuario presenta su contrasena original al iniciar sesion
- **THEN** el sistema la valida contra el hash sin necesitar el texto plano almacenado

### Requirement: Proteccion contra fuerza bruta e inyeccion
El sistema SHALL limitar los intentos repetidos en los endpoints de acceso y registro, y SHALL resolver todos los accesos a datos mediante consultas parametrizadas, sin SQL construido por concatenacion.

#### Scenario: Intentos repetidos de acceso
- **WHEN** se superan los intentos permitidos desde un origen o contra un identificador
- **THEN** el sistema responde de forma generica sin revelar si la cuenta existe

#### Scenario: Identificador con aspecto de inyeccion
- **WHEN** el identificador contiene comillas o patrones tipicos de inyeccion SQL
- **THEN** el sistema lo trata como un valor literal y responde con el error generico de acceso

### Requirement: Finalizacion de onboarding registrada
El sistema SHALL registrar el momento en que un perfil completa su onboarding y exponerlo en el perfil propio, manteniendo completadas a las cuentas existentes previas a esta funcionalidad.

#### Scenario: Perfil propio tras completar
- **WHEN** un usuario consulta su perfil despues de finalizar el onboarding
- **THEN** la respuesta incluye que su onboarding esta completado y desde cuando

#### Scenario: Cuenta existente tras la migracion
- **WHEN** una cuenta anterior a esta funcionalidad consulta su perfil
- **THEN** aparece como completada y no se le vuelve a pedir el onboarding

### Requirement: Porcentaje de completitud del perfil
El sistema SHALL calcular en servidor el porcentaje de completitud del perfil propio por rol (cliente: onboarding, nombre y telefono; trabajador: ademas documento enviado y verificacion aprobada) y exponerlo junto con los rubros pendientes.

#### Scenario: Cliente recien completado
- **WHEN** un cliente finaliza su onboarding con nombre y telefono
- **THEN** su porcentaje es 100% sin rubros pendientes

#### Scenario: Trabajador que omitio documentos
- **WHEN** un trabajador finaliza el onboarding sin enviar documentos
- **THEN** su porcentaje refleja los rubros de documento y verificacion como pendientes

#### Scenario: Trabajador verificado
- **WHEN** la verificacion de un trabajador es aprobada por un administrador
- **THEN** su porcentaje llega a 100% sin cambiar sus demas datos
