# public-landing Specification

## Purpose

Presenta Conecta Komers a visitantes sin sesion: explica el producto, muestra la confianza (verificacion y calificacion bilateral) y dirige a registro, login o solicitudes segun corresponda.

## Requirements

### Requirement: Landing publica accesible sin sesion
La ruta raiz SHALL mostrar una landing publica a visitantes sin sesion, sin redirigirlos directamente al login.

#### Scenario: Visitante sin sesion
- **WHEN** un visitante sin sesion abre la ruta raiz
- **THEN** ve la landing con propuesta de valor y llamadas a la accion

#### Scenario: Usuario con sesion
- **WHEN** un usuario autenticado abre la ruta raiz
- **THEN** es redirigido a la pantalla de solicitudes

### Requirement: Llamadas a la accion por rol
La landing SHALL ofrecer una accion para clientes y otra para trabajadores que lleven al registro con el rol correspondiente.

#### Scenario: CTA cliente
- **WHEN** un visitante elige la accion de cliente
- **THEN** llega al registro con rol cliente preseleccionado

#### Scenario: CTA trabajador
- **WHEN** un visitante elige la accion de trabajador
- **THEN** llega al registro con rol trabajador preseleccionado

### Requirement: Secciones de confianza y como funciona
La landing SHALL explicar en pasos como funciona el servicio y mostrar las senales de confianza del producto: verificacion de identidad y calificacion bilateral.

#### Scenario: Contenido de confianza
- **WHEN** el visitante recorre la landing
- **THEN** encuentra la explicacion del flujo y las senales de verificacion y calificacion mutua

### Requirement: Categorias visibles
La landing SHALL mostrar las categorias de oficio activas obtenidas de la API, y SHALL mantener el contenido principal si la consulta falla.

#### Scenario: Categorias cargadas
- **WHEN** la consulta de categorias responde con datos
- **THEN** la landing muestra las categorias activas

#### Scenario: API no disponible
- **WHEN** la consulta de categorias falla
- **THEN** la landing conserva el resto del contenido y no rompe la pagina

### Requirement: Layout responsive de landing
La landing SHALL adaptarse a movil y escritorio sin desbordar contenido.

#### Scenario: Movil de 390px
- **WHEN** la landing se visualiza a 390px
- **THEN** las secciones se apilan en una columna y los CTAs son tactiles
