# auth-experience Specification

## Purpose

Define la experiencia de acceso y registro de Conecta Komers con identidad de marca, opcion de Google, estados completos y movimiento accesible.

## Requirements

### Requirement: Login con identidad de marca
La pantalla de login SHALL presentar el formulario junto a un panel de marca que comunique la propuesta del producto y aceptar como identificador el email o el telefono registrado.

#### Scenario: Login en escritorio
- **WHEN** un visitante abre el login en un ancho de escritorio
- **THEN** ve el formulario y el panel de marca en una composicion de dos columnas

#### Scenario: Login en movil
- **WHEN** un visitante abre el login a 390px
- **THEN** el panel de marca se simplifica y el formulario ocupa una sola columna

#### Scenario: Login con telefono
- **WHEN** un usuario escribe su telefono registrado en el campo de acceso
- **THEN** el sistema acepta el identificador y solicita su contrasena como con el email

### Requirement: Inicio de sesion alternativo con Google
La pantalla de login SHALL ofrecer un acceso con Google ademas del formulario de email y contrasena. Si el acceso crea una cuenta nueva o el perfil esta incompleto, el sistema SHALL derivar a la persona al onboarding en lugar de entrar directo.

#### Scenario: Boton de Google
- **WHEN** el backend tiene configurado el client id de Google
- **THEN** el login muestra la opcion de continuar con Google

#### Scenario: Primer acceso con Google desde login
- **WHEN** una persona sin cuenta inicia sesion con Google desde la pantalla de login
- **THEN** el sistema le pregunta su rol en el onboarding antes de habilitar el sistema

### Requirement: Mostrar u ocultar contrasena
El formulario SHALL permitir alternar la visibilidad de la contrasena.

#### Scenario: Alternar visibilidad
- **WHEN** el usuario activa el control de visibilidad
- **THEN** el campo muestra u oculta el texto sin perder lo escrito

### Requirement: Estados de envio y error
El login SHALL mostrar un estado de envio mientras valida credenciales y un unico mensaje generico de error si el acceso falla, sin distinguir si fallo el identificador, la contrasena o la cuenta no existe.

#### Scenario: Envio en curso
- **WHEN** el usuario envia el formulario
- **THEN** el boton indica carga y se deshabilita para evitar doble envio

#### Scenario: Credenciales invalidas
- **WHEN** las credenciales son rechazadas por cualquier causa
- **THEN** se muestra el mensaje generico de credenciales invalidas y el usuario puede reintentar

### Requirement: Registro con seleccion de rol
La pantalla de registro SHALL permitir elegir entre cliente y trabajador y validar los campos obligatorios, incluido el telefono requerido para completar el registro u onboarding. Si el email o el telefono ya tienen cuenta, SHALL informar el motivo y derivar automaticamente al login con el identificador precargado.

#### Scenario: Registro como trabajador
- **WHEN** un visitante elige trabajador y completa los campos requeridos
- **THEN** se crea la cuenta y se inicia sesion

#### Scenario: Registro sin telefono
- **WHEN** un visitante intenta completar su registro u onboarding sin telefono
- **THEN** el sistema no finaliza el alta y le pide registrar su numero

#### Scenario: Correo ya registrado
- **WHEN** un visitante se registra con un email que ya tiene cuenta
- **THEN** el sistema le dice que ese correo ya esta registrado y lo manda al login con su correo precargado

#### Scenario: Telefono ya registrado
- **WHEN** un visitante se registra con un telefono que ya tiene cuenta, aun en otro formato
- **THEN** el sistema le dice que ese numero ya esta registrado y lo manda al login con su numero precargado

#### Scenario: Login precargado tras duplicado
- **WHEN** el visitante llega al login derivado de un registro duplicado
- **THEN** el campo de acceso ya trae su email o telefono y ve el aviso de que su cuenta ya existe

### Requirement: Movimiento accesible
Las animaciones de entrada y feedback de presion SHALL respetar la preferencia de movimiento reducido del sistema.

#### Scenario: Movimiento reducido
- **WHEN** el usuario tiene activada la preferencia de movimiento reducido
- **THEN** las transiciones de entrada se reducen a un cambio de opacidad sin desplazamiento
