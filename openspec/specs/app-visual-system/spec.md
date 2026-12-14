# app-visual-system Specification

## Purpose

Define un lenguaje visual de app moderna para Conecta Komers: tipografia sans con jerarquia por peso, bloques redondeados, acciones pill, tarjetas con elevacion, shell de navegacion y movimiento sutil accesible.

## Requirements

### Requirement: Tipografia sans con jerarquia por peso
La interfaz SHALL usar una tipografia sans en todo el producto, sin serif en titulos ni cuerpo, y SHALL construir la jerarquia con peso y tamaño.

#### Scenario: Titulo principal
- **WHEN** se muestra un titulo de pantalla
- **THEN** usa sans en peso alto y tamaño de display

#### Scenario: Sin serif en el producto
- **WHEN** se recorren landing, login y pantalla principal
- **THEN** ningun texto de interfaz usa tipografia serif

### Requirement: Escala de forma de app
La interfaz SHALL usar una escala unica: tarjetas 20, inputs 14, acciones pill y hojas 24.

#### Scenario: Accion principal
- **WHEN** el usuario ve un boton de accion
- **THEN** el boton es pill y usa el color de accion

#### Scenario: Tarjeta
- **WHEN** se muestra contenido en una tarjeta
- **THEN** la tarjeta usa radio 20 y no un borde fino como unica separacion

### Requirement: Elevacion y feedback
Las tarjetas SHALL tener elevacion suave y feedback de hover/presion en elementos interactivos.

#### Scenario: Hover de tarjeta
- **WHEN** el usuario pasa el cursor sobre una tarjeta interactiva
- **THEN** la tarjeta se eleva ligeramente sin mover el contenido de forma brusca

#### Scenario: Presion de boton
- **WHEN** el usuario presiona un boton
- **THEN** se reduce ligeramente su escala como feedback

### Requirement: Shell de app con navegacion
El area autenticada SHALL ofrecer navegacion inferior en movil y navegacion superior en escritorio, con acceso a inicio, accion principal y cuenta.

#### Scenario: Navegacion en movil
- **WHEN** un usuario autenticado esta en una pantalla principal a 390px
- **THEN** ve una barra inferior con acceso a inicio, accion principal y salir

#### Scenario: Navegacion en escritorio
- **WHEN** un usuario autenticado esta en escritorio
- **THEN** ve la navegacion en la barra superior

### Requirement: Landing con bloques de marca
La landing SHALL presentar un bloque de marca dominante y llamadas a la accion como acciones pill, manteniendo el contenido existente.

#### Scenario: Hero de landing
- **WHEN** un visitante abre la landing en escritorio
- **THEN** ve un bloque de marca dominante con los CTAs de cliente y trabajador

### Requirement: Composicion de landing no uniforme
La landing SHALL combinar composiciones asimetricas, bandas de ancho completo, pasos con numeros grandes y un acordeon de preguntas, evitando que todas las secciones sean tarjetas iguales.

#### Scenario: Escena de producto en el hero
- **WHEN** un visitante ve el hero en escritorio
- **THEN** observa una escena compuesta por la solicitud principal y piezas flotantes, no una sola tarjeta centrada

#### Scenario: Secciones variadas
- **WHEN** el visitante recorre la landing
- **THEN** encuentra una banda de confianza, pasos sin tarjetas y un acordeon de preguntas frecuentes

### Requirement: Flujo de solicitud visible con etapas
La pantalla de detalle de solicitud SHALL mostrar las etapas del servicio y una guia contextual, y SHALL actualizar la etapa al asignar, completar o calificar.

#### Scenario: Etapa inicial
- **WHEN** una solicitud no tiene postulaciones
- **THEN** la pantalla muestra la etapa de solicitud publicada y una guia para esperar postulaciones

#### Scenario: Asignacion avanza la etapa
- **WHEN** el cliente acepta una postulacion
- **THEN** la etapa avanza a servicio asignado con una transicion visible

#### Scenario: Cierre y calificacion
- **WHEN** el servicio se marca completado
- **THEN** la pantalla habilita la calificacion bilateral como siguiente etapa

### Requirement: Transicion visual al cambiar de rol
El registro SHALL cambiar el panel de marca y el texto segun el rol elegido, con una transicion animada, ademas del estado del boton.

#### Scenario: Cambio a trabajador
- **WHEN** el visitante elige trabajador
- **THEN** el panel cambia su mensaje y su tratamiento visual con una transicion

#### Scenario: Cambio a cliente
- **WHEN** el visitante vuelve a cliente
- **THEN** el panel regresa a su mensaje de cliente con la misma transicion

### Requirement: Acceso con Google visible
El login SHALL mostrar siempre la opcion de continuar con Google y SHALL informar si la configuracion no esta disponible.

#### Scenario: Google visible sin configuracion
- **WHEN** el visitante abre el login sin client id configurado
- **THEN** ve el boton de Google y al usarlo recibe un aviso claro

### Requirement: Landing estilo app financiera
La landing SHALL usar un hero de marca con gradiente de ancho completo, secciones alternadas con visuales de producto y tarjetas de audiencia, inspirada en el lenguaje de apps financieras modernas sin copiar su identidad.

#### Scenario: Hero de ancho completo
- **WHEN** un visitante abre la landing en escritorio
- **THEN** ve un hero de marca con gradiente que ocupa todo el ancho, con titular, CTAs y una vista del producto

#### Scenario: Secciones alternadas
- **WHEN** el visitante recorre la landing
- **THEN** encuentra secciones con texto e imagen alternando lados, no solo bloques apilados

#### Scenario: Tarjetas de audiencia
- **WHEN** el visitante llega a la seccion de audiencias
- **THEN** ve una tarjeta para clientes y otra para trabajadores con sus beneficios y CTA

### Requirement: Secciones adaptadas al tema
Las bandas y secciones de la landing SHALL adaptarse al tema activo y SHALL evitar fondos negros forzados en modo claro.

#### Scenario: Modo claro sin bandas negras
- **WHEN** la landing se ve en modo claro
- **THEN** el hero usa un gradiente de marca y las secciones de contenido usan superficies claras

#### Scenario: Modo oscuro
- **WHEN** la landing se ve en modo oscuro
- **THEN** las superficies y el gradiente usan la variante oscura de la paleta

### Requirement: Revelado al desplazar
Las secciones SHALL revelarse sutilmente al entrar en el viewport, con un fallback visible si el observador no esta disponible y sin animacion con movimiento reducido.

#### Scenario: Seccion visible
- **WHEN** una seccion entra al viewport
- **THEN** aparece con un desplazamiento sutil

#### Scenario: Sin observador o movimiento reducido
- **WHEN** no hay IntersectionObserver o el usuario prefiere movimiento reducido
- **THEN** la seccion se muestra visible sin animacion

### Requirement: Historia de scroll sticky
La landing SHALL presentar el flujo con un visual sticky que cambia de etapa al desplazar y con una barra de progreso de lectura.

#### Scenario: Cambio de etapa al desplazar
- **WHEN** el visitante recorre la historia de la landing
- **THEN** el visual sticky avanza de etapa (publicada, propuestas, calificada) segun la seccion visible

#### Scenario: Progreso de lectura
- **WHEN** el visitante hace scroll
- **THEN** una barra superior refleja el avance de la pagina

#### Scenario: Parallax con movimiento reducido
- **WHEN** el sistema prefiere movimiento reducido
- **THEN** el parallax del hero no se aplica y la historia mantiene su cambio de etapa

### Requirement: Demostracion interactiva en la landing
La landing SHALL mostrar una vista previa de la app que recorra el flujo real (publicada, propuestas, asignada, calificada) y permita elegir el paso.

#### Scenario: Recorrido automatico
- **WHEN** un visitante deja la landing sin interactuar
- **THEN** la vista previa avanza por los pasos del flujo con una transicion

#### Scenario: Seleccion manual
- **WHEN** el visitante elige un paso de la vista previa
- **THEN** la vista previa muestra ese estado del flujo

#### Scenario: Movimiento reducido
- **WHEN** el sistema prefiere movimiento reducido
- **THEN** la vista previa no avanza sola y el visitante controla los pasos

### Requirement: Densidad lateral
El layout SHALL aprovechar el ancho disponible en escritorio con menos margen lateral.

#### Scenario: Escritorio ancho
- **WHEN** la app se ve a 1280px
- **THEN** el contenido usa mas ancho util que antes, sin perder legibilidad

### Requirement: Logo con presencia
El logo del encabezado SHALL tener tamano suficiente para leerse con claridad en movil y escritorio sin romper la barra.

#### Scenario: Logo en movil
- **WHEN** la landing se ve a 390px
- **THEN** el logo es legible y la barra no desborda

### Requirement: Movimiento accesible
Las transiciones de entrada y feedback SHALL respetar la preferencia de movimiento reducido.

#### Scenario: Movimiento reducido
- **WHEN** el sistema tiene activada la preferencia de movimiento reducido
- **THEN** las animaciones se reducen a cambios de opacidad sin desplazamiento

### Requirement: Modo oscuro con preferencia
La interfaz SHALL ofrecer modo claro y oscuro, respetar la preferencia del sistema al iniciar y recordar la eleccion del usuario.

#### Scenario: Cambio manual de tema
- **WHEN** el usuario activa el modo oscuro
- **THEN** la interfaz cambia a la paleta oscura y conserva la eleccion al recargar

#### Scenario: Preferencia del sistema
- **WHEN** el usuario no ha elegido un tema y el sistema prefiere oscuro
- **THEN** la interfaz inicia en modo oscuro

### Requirement: Animaciones de interfaz
La interfaz SHALL usar animaciones con proposito: entrada escalonada de contenido, esqueletos con brillo, elementos flotantes de marca y aparicion de avisos.

#### Scenario: Entrada de contenido
- **WHEN** se carga una pantalla con listas o tarjetas
- **THEN** el contenido entra de forma escalonada sin bloquear la lectura

#### Scenario: Aviso de exito
- **WHEN** aparece una confirmacion
- **THEN** el aviso entra con una transicion breve y se retira solo

### Requirement: Rol visible en todo momento
La interfaz autenticada SHALL mostrar de forma permanente que tipo de usuario esta en sesion (Cliente, Trabajador o Administrador) en el header, en escritorio y en movil, sin abrir menus adicionales. Mientras el perfil este incompleto, la insignia SHALL indicar ese estado en lugar de un rol provisional.

#### Scenario: Sesion en escritorio
- **WHEN** un usuario autenticado usa el sistema en escritorio
- **THEN** el header muestra su rol junto al avatar de forma permanente

#### Scenario: Sesion en movil
- **WHEN** un usuario autenticado usa el sistema en un ancho movil
- **THEN** el header muestra su rol o su estado de perfil incompleto sin necesidad de abrir la navegacion inferior

#### Scenario: Perfil incompleto
- **WHEN** la sesion es nueva y aun no finaliza el onboarding
- **THEN** la insignia indica que el perfil esta incompleto en vez de afirmar un rol definitivo
