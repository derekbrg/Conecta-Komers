# users Specification

## Purpose

Autenticacion, registro y perfiles de usuario de Conecta Komers, incluyendo roles y estado de la cuenta.

## Requirements

### Requirement: Registro con email y telefono unicos
El sistema SHALL registrar usuarios con un email unico y un telefono unico u opcional, rechazando duplicados.

#### Scenario: Registro exitoso
- **WHEN** un visitante envia email y telefono no registrados
- **THEN** el sistema crea la cuenta con estado activo y devuelve tokens JWT

#### Scenario: Email duplicado
- **WHEN** un visitante intenta registrarse con un email ya existente
- **THEN** el sistema devuelve error 400 y no crea la cuenta

### Requirement: Autenticacion JWT con refresh y OAuth Google
El sistema SHALL emitir tokens JWT de acceso y refresco, y SHALL permitir iniciar sesion con Google mediante id_token.

#### Scenario: Login con email y contrasena
- **WHEN** un usuario envia credenciales validas al endpoint de tokens
- **THEN** el sistema devuelve access y refresh tokens

#### Scenario: Login con Google
- **WHEN** un usuario envia un id_token valido de Google
- **THEN** el sistema crea o recupera la cuenta y devuelve tokens JWT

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
