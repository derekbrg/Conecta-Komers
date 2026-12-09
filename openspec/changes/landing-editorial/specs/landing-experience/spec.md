# Spec Delta

## Purpose

Define la landing pública de Conecta Komers como una presentación editorial de producto: qué es, cómo funciona, por qué confiar y cómo empezar, con navegación responsive y CTAs reales.

## ADDED Requirements

### Requirement: Navegacion responsive con menu movil
La landing SHALL ofrecer navegacion central en escritorio y un menu movil funcional con acceso a secciones y acciones de cuenta.

#### Scenario: Navegacion de escritorio
- **WHEN** un visitante abre la landing en escritorio
- **THEN** ve logo, enlaces a servicios, como funciona, profesionales y confianza, y acciones de iniciar sesion y publicar

#### Scenario: Menu movil
- **WHEN** un visitante abre el menu en 390px
- **THEN** puede navegar a las secciones y cerrar el menu con teclado o toque

#### Scenario: Estado de navegacion
- **WHEN** el visitante hace scroll por la landing
- **THEN** el header cambia sutilmente de fondo, el enlace de la seccion visible queda activo y una linea violeta muestra el progreso de lectura

#### Scenario: Microinteracciones
- **WHEN** el visitante pasa el cursor o presiona un boton o tarjeta
- **THEN** el elemento responde en 200 ms con elevacion, cambio de color, desplazamiento de flecha o escala de presion, sin rebotes

### Requirement: Hero editorial con producto
El hero SHALL comunicar la propuesta en pocos segundos con titular grande, descripcion, dos CTAs y una interfaz de producto con datos ilustrativos identificados como ejemplo.

#### Scenario: Datos ilustrativos
- **WHEN** el hero muestra una solicitud y propuestas
- **THEN** el contenido se marca como ejemplo y no se presenta como actividad real

### Requirement: Categorias honestas
La seccion de categorias SHALL usar el catalogo existente cuando este disponible y, si no lo esta, SHALL mostrar un estado alternativo sin inventar categorias.

#### Scenario: Catalogo no publico
- **WHEN** la consulta de categorias no esta disponible para visitantes
- **THEN** la seccion muestra un estado elegante con ejemplos documentados y una accion para registrarse

### Requirement: Proceso de cuatro pasos
La landing SHALL explicar publicar, recibir propuestas, comparar y elegir, y completar y calificar, con representaciones de producto coherentes.

#### Scenario: Recorrido del proceso
- **WHEN** el visitante recorre la seccion de como funciona
- **THEN** entiende los cuatro pasos y la siguiente accion

### Requirement: Preguntas frecuentes accesibles
La landing SHALL incluir un acordeon de preguntas frecuentes operable por teclado, con estado `aria-expanded` y transicion natural de altura y opacidad.

#### Scenario: Abrir una pregunta
- **WHEN** el visitante activa una pregunta
- **THEN** la respuesta se despliega con una transicion de altura/opacidad y el indicador cambia de estado

### Requirement: Experiencia para profesionales
La landing SHALL dedicar una seccion a trabajadores con beneficios reales y CTA de registro profesional.

#### Scenario: CTA profesional
- **WHEN** un trabajador elige ofrecer sus servicios
- **THEN** llega al registro con rol trabajador

### Requirement: Confianza y transparencia
La seccion de confianza SHALL explicar verificacion de cuenta y profesionales, valoraciones mutuas, privacidad del telefono y que el pago se acuerda directamente entre las partes.

#### Scenario: Pago directo
- **WHEN** el visitante lee la seccion de confianza
- **THEN** entiende que la plataforma no procesa ni garantiza pagos

### Requirement: Cierre y footer con rutas reales
La landing SHALL cerrar con una CTA de alto impacto y un footer organizado que solo enlace a rutas existentes.

#### Scenario: Enlaces reales
- **WHEN** el visitante usa un enlace del footer
- **THEN** llega a una ruta implementada o a una seccion de la landing

### Requirement: Movimiento accesible
La landing SHALL usar una sola libreria de animacion (Motion for React) y SHALL distinguir entre animaciones disparadas al entrar en viewport y animaciones ligadas al scroll. Las entradas SHALL durar 600–900 ms y las microinteracciones 150–300 ms. No SHALL haber scroll hijacking ni bucles decorativos.

#### Scenario: Movimiento reducido
- **WHEN** el sistema prefiere movimiento reducido
- **THEN** el contenido se muestra visible de inmediato, el parallax y los desplazamientos se desactivan y el menu/acordeon cambian sin animacion

#### Scenario: Sin observador
- **WHEN** el navegador no soporta `IntersectionObserver`
- **THEN** el contenido se muestra directamente, sin dejar secciones ocultas

#### Scenario: Entrada del hero
- **WHEN** la landing carga en escritorio
- **THEN** logo/navegacion, eyebrow, lineas del titular, descripcion, CTAs, imagen y mock aparecen en una secuencia escalonada y perceptible

### Requirement: Animaciones de scroll
La landing SHALL revelar secciones y grupos con stagger, SHALL aplicar una mascara editorial y parallax a las fotografias principales, y SHALL vincular el progreso narrativo del proceso al scroll.

#### Scenario: Seccion al entrar en viewport
- **WHEN** una seccion entra en el viewport por primera vez
- **THEN** aparece con desplazamiento y opacidad progresivos y no vuelve a animarse

#### Scenario: Stagger de grupos
- **WHEN** entran categorias, pasos, beneficios o elementos de confianza
- **THEN** cada elemento entra con un retraso respecto al anterior (60–120 ms), no todos a la vez

#### Scenario: Mascara y parallax de fotografia
- **WHEN** el visitante hace scroll sobre una fotografia editorial
- **THEN** la imagen se revela con `clip-path` y se desplaza entre 20 y 28 px dentro de su marco con escala de seguridad 1.10

#### Scenario: Proceso narrativo
- **WHEN** el visitante recorre la seccion de como funciona
- **THEN** la linea de progreso se dibuja por tramos, el indicador del paso activo cambia de estado y el mock activo gana protagonismo sin secuestrar el scroll

### Requirement: SEO y accesibilidad
La landing SHALL incluir titulo y metadatos, HTML semantico, jerarquia de encabezados, alt en imagenes, foco visible y contraste AA.

#### Scenario: Navegacion por teclado
- **WHEN** el visitante navega con teclado
- **THEN** los enlaces, botones y menu movil muestran foco y son operables
