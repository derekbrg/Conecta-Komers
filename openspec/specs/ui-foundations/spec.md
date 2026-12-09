# ui-foundations Specification

## Purpose

Define la identidad visual, la tipografia, el logo y los estados de la interfaz web para que Conecta Komers se vea y se sienta como un marketplace de oficios propio, con una experiencia movil-first consistente.

## Requirements

### Requirement: Identidad de color con roles definidos
La interfaz SHALL usar la paleta aprobada con roles fijos: marfil para superficies, carbon para texto, violeta para accion primaria e identidad, y menta solo para verificacion y exito.

#### Scenario: Accion primaria en violeta
- **WHEN** un usuario ve el boton principal de una pantalla
- **THEN** el boton usa violeta plano como color de accion, sin gradientes ni resplandor

#### Scenario: Verificacion en menta
- **WHEN** se muestra el estado de un trabajador verificado
- **THEN** la interfaz usa el sello menta con texto carbon y no usa menta como texto sobre marfil

### Requirement: Tipografia consistente
La interfaz SHALL aplicar Fraunces para titulos, Instrument Sans para texto y controles, e IBM Plex Mono para codigos como el codigo postal.

#### Scenario: Titulo y cuerpo diferenciados
- **WHEN** se muestra una pantalla con titulo y contenido
- **THEN** el titulo usa la tipografia de display y el contenido usa la tipografia de interfaz

### Requirement: Variantes de logo legibles
El sistema SHALL ofrecer variantes de logo legibles sobre fondo claro y oscuro, y una variante mono para contextos pequenos.

#### Scenario: Logo sobre marfil
- **WHEN** el logo aparece sobre una superficie marfil
- **THEN** se usa la variante de tinta/violeta, no la version blanca

#### Scenario: Logo sobre carbon
- **WHEN** el logo aparece sobre una superficie carbon
- **THEN** se usa la variante inverse en marfil con el punto del pin en menta

### Requirement: Estados completos en el listado de solicitudes
La pantalla de solicitudes SHALL presentar estados de carga, vacio, error y exito, ademas del estado con resultados.

#### Scenario: Carga de solicitudes
- **WHEN** los datos de solicitudes aun no llegan
- **THEN** se muestran esqueletos con la forma de las tarjetas finales

#### Scenario: Sin resultados
- **WHEN** la consulta no devuelve solicitudes
- **THEN** se muestra un estado vacio con una accion para publicar la primera solicitud

#### Scenario: Error de carga
- **WHEN** la consulta de solicitudes falla
- **THEN** se muestra un mensaje de error con una accion de reintentar

#### Scenario: Creacion exitosa
- **WHEN** el cliente publica una solicitud correctamente
- **THEN** se muestra una confirmacion visual de exito

### Requirement: Layout responsive movil-first
La pantalla de solicitudes SHALL adaptarse a anchos moviles y de escritorio sin desbordar contenido.

#### Scenario: Movil de 390px
- **WHEN** la pantalla se visualiza a 390px de ancho
- **THEN** filtros y tarjetas se apilan en una columna y los controles mantienen un area tactil suficiente

#### Scenario: Valores largos
- **WHEN** un email o codigo postal es largo
- **THEN** el texto envuelve sin desbordar la tarjeta

### Requirement: Accesibilidad visual y de interaccion
La interfaz SHALL mantener contraste suficiente, foco visible y no depender solo del color para comunicar estado.

#### Scenario: Foco visible
- **WHEN** un usuario navega con teclado
- **THEN** el elemento enfocado muestra un anillo de foco visible

#### Scenario: Estado no solo por color
- **WHEN** se muestra el estado de una solicitud
- **THEN** el estado incluye etiqueta textual ademas del color
