# auth-experience Specification

## Purpose

Define la experiencia de acceso y registro de Conecta Komers con identidad de marca, opcion de Google, estados completos y movimiento accesible.

## Requirements

### Requirement: Login con identidad de marca
La pantalla de login SHALL presentar el formulario junto a un panel de marca que comunique la propuesta del producto.

#### Scenario: Login en escritorio
- **WHEN** un visitante abre el login en un ancho de escritorio
- **THEN** ve el formulario y el panel de marca en una composicion de dos columnas

#### Scenario: Login en movil
- **WHEN** un visitante abre el login a 390px
- **THEN** el panel de marca se simplifica y el formulario ocupa una sola columna

### Requirement: Inicio de sesion alternativo con Google
La pantalla de login SHALL ofrecer un acceso con Google ademas del formulario de email y contrasena.

#### Scenario: Boton de Google
- **WHEN** el backend tiene configurado el client id de Google
- **THEN** el login muestra la opcion de continuar con Google

### Requirement: Mostrar u ocultar contrasena
El formulario SHALL permitir alternar la visibilidad de la contrasena.

#### Scenario: Alternar visibilidad
- **WHEN** el usuario activa el control de visibilidad
- **THEN** el campo muestra u oculta el texto sin perder lo escrito

### Requirement: Estados de envio y error
El login SHALL mostrar un estado de envio mientras valida credenciales y un error claro si fallan.

#### Scenario: Envio en curso
- **WHEN** el usuario envia el formulario
- **THEN** el boton indica carga y se deshabilita para evitar doble envio

#### Scenario: Credenciales invalidas
- **WHEN** las credenciales son rechazadas
- **THEN** se muestra un mensaje de error y el usuario puede reintentar

### Requirement: Registro con seleccion de rol
La pantalla de registro SHALL permitir elegir entre cliente y trabajador y validar los campos obligatorios.

#### Scenario: Registro como trabajador
- **WHEN** un visitante elige trabajador y completa los campos requeridos
- **THEN** se crea la cuenta y se inicia sesion

### Requirement: Movimiento accesible
Las animaciones de entrada y feedback de presion SHALL respetar la preferencia de movimiento reducido del sistema.

#### Scenario: Movimiento reducido
- **WHEN** el usuario tiene activada la preferencia de movimiento reducido
- **THEN** las transiciones de entrada se reducen a un cambio de opacidad sin desplazamiento
