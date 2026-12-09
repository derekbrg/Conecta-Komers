# Tasks

## 1. Tokens, tipografia y movimiento

- [x] 1.1 Retirar Fraunces del runtime (import y dependencia) y verificar que `npm run build` compila sin la fuente.
- [x] 1.2 Actualizar tokens: escala de forma (20/14/999/24), sombras suaves y superficies blancas; verificar que una tarjeta usa radio 20 y sombra.
- [x] 1.3 Convertir `font-display` a sans 700 con tracking negativo y verificar que no queda serif en la interfaz.
- [x] 1.4 Añadir feedback de hover/presion (lift y scale) con reduced motion, y verificar que el movimiento se desactiva con la preferencia.

## 2. Shell de app

- [x] 2.1 Implementar top bar de escritorio con avatar de inicial y navegacion pill, y verificar en 1280px.
- [x] 2.2 Implementar barra inferior movil (Inicio, accion principal, Salir) y verificar que no tapa contenido a 390px.
- [x] 2.3 Verificar que la navegacion conserva acceso a Admin solo para administradores.

## 3. Refresco de pantallas

- [x] 3.1 Refrescar la landing con bloque de marca dominante, tarjetas redondeadas y CTAs pill, y verificar el render.
- [x] 3.2 Actualizar el panel de autenticacion a bloque violeta con formulario en tarjeta blanca, y verificar login/registro.
- [x] 3.3 Refrescar Solicitudes con bloque de resumen (conteos) y tarjetas elevadas, y verificar estados y responsive.
- [x] 3.4 Actualizar/ajustar las pruebas RTL afectadas y verificar que `npm test` pasa.

## 4. Verificacion final

- [x] 4.1 Ejecutar `npm run build` y `npm test` y verificar que ambos pasan.
  <!-- build OK; vitest 19/19. -->
- [x] 4.2 Ejecutar el conteo anti-slop (acento, radios, emojis, gradientes, labels) y verificar el resultado.
  <!-- rounded: action/card/input/pill/sheet; gradients 0; serif 0; emoji 0. -->
- [x] 4.3 Renderizar landing, login y solicitudes a 390/1280 y registrar capturas.
  <!-- Capturas en openspec/changes/app-visual-refresh/captures/. -->
- [x] 4.4 Verificar contraste, foco, areas tactiles >= 44px y reduced motion.
  <!-- Foco global; botones/inputs 44px; nav inferior 56px; reduced motion enter-up -> enter-fade (verificado con Playwright). -->

## 5. Modo oscuro

- [x] 5.1 Migrar los colores a variables CSS con paleta clara y oscura, y verificar que al alternar `.dark` cambian canvas, superficie y texto.
  <!-- Variables en :root/.dark; verificado canvas light rgb(246,243,238) vs dark rgb(12,12,16). -->
- [x] 5.2 Implementar ThemeToggle con persistencia y preferencia del sistema, y verificar que la eleccion sobrevive a recargar.
  <!-- ThemeToggle + script anti-FOUC; reload conserva dark. -->
- [x] 5.3 Ajustar contraste y elevacion en modo oscuro, y verificar legibilidad de texto, chips y estados.
  <!-- Sombras propias por tema; badge con icono currentColor; texto ink casi marfil. -->

## 6. Animaciones y pulido

- [x] 6.1 Implementar entrada escalonada (stagger) en landing, login y solicitudes, y verificar la secuencia sin bloquear lectura.
  <!-- entrance stagger con delays; verificado animationName enter-up. -->
- [x] 6.2 Implementar shimmer en esqueletos, slide del toast y flotacion del bloque de marca, y verificar cada uno.
  <!-- shimmer 1.4s, float 6s, toast-in 240ms; verificado por computed styles. -->
- [x] 6.3 Afinar la paleta (violeta mas vivo, menta mas luminosa) y verificar contraste en claro y oscuro.
  <!-- violeta #6C4CE0 / #9B7BFF, menta #3FD0B0 / #4FE0C0. -->

## 7. Verificacion final ampliada

- [x] 7.1 Ejecutar `npm run build` y `npm test` y verificar que ambos pasan.
  <!-- build OK; vitest 21/21. -->
- [x] 7.2 Ejecutar el conteo anti-slop y verificar el resultado.
  <!-- rounded action/card/input/pill/sheet; gradients funcionales (glow/shimmer); emoji 0; serif 0. -->
- [x] 7.3 Renderizar landing, login y solicitudes en claro y oscuro a 390/1280 y registrar capturas.
  <!-- Capturas *-light-* y *-dark-* en openspec/changes/app-visual-refresh/captures/. -->
- [x] 7.4 Verificar reduced motion, foco, areas tactiles y contraste de ambos temas.
  <!-- reduced: float/skeleton none, stagger a fade; inputs/botones 44px; foco global; contraste revisado. -->

## 8. Landing art direction

- [x] 8.1 Aumentar el tamano del logo del header y verificar que la barra no desborda a 390px ni en escritorio.
  <!-- Logo 138x46; barra estable a 390 y 1280. -->
- [x] 8.2 Rehacer el hero como composicion asimetrica con escena de producto (solicitud principal y piezas flotantes) y verificar responsive.
  <!-- Hero con card principal + propuesta + chips flotantes; en movil una sola card. -->
- [x] 8.3 Sustituir el grid de pasos por una banda de confianza y pasos con numeros grandes y divisores, y verificar que no son tarjetas.
  <!-- Banda de 4 stats y pasos 01/02/03 con border-t. -->
- [x] 8.4 Añadir un bloque de marca con bento interno y seccion alternada, y verificar la composicion.
  <!-- Bloque violeta con tres piezas de distinto tamano. -->
- [x] 8.5 Añadir marquee de oficios y FAQ con `<details>`, y verificar reduced motion y apertura.
  <!-- Marquee con mask y pausa al hover; FAQ nativo con + rotado. -->
- [x] 8.6 Capturar landing claro/oscuro a 390/1280 y verificar el resultado.
  <!-- landing-{light,dark}-{390,1280}.png actualizados. -->

## 9. Densidad

- [x] 9.1 Ajustar el contenedor principal y el header a `max-w-6xl` con padding lateral menor, y verificar a 1280px.
  <!-- max-w-6xl con px-4 sm:px-6. -->

## 10. Flujo de solicitud

- [x] 10.1 Implementar stepper de 5 etapas con barra de progreso, etapa activa animada y guia contextual, y verificar cada estado.
  <!-- Stepper Publicada→Propuestas→Asignada→Completada→Calificada, pulse en activa, guia por rol. -->
- [x] 10.2 Integrar servicio y calificaciones del request (fetch de services/ratings) y verificar que la etapa avanza al aceptar y completar.
  <!-- Verificado: aceptar paso de Etapa 2 a Etapa 3. -->
- [x] 10.3 Rehacer las tarjetas de postulacion con precio grande, estado y CTA clara de aceptar/asignar, y verificar la transicion al aceptar.
  <!-- Precio display, estado, boton Aceptar y asignar; aceptada se marca en mint. -->
- [x] 10.4 Añadir acciones de completar/cancelar servicio y formulario de calificacion bilateral, y verificar el cierre del flujo.
  <!-- Botones por rol + formulario 1-5 con comentario. -->
- [x] 10.5 Agregar pruebas del detalle (etapas y acciones) y verificar `npm test`.

## 11. Registro y Google

- [x] 11.1 Convertir el selector de rol en segmented control con indicador deslizante, y verificar el cambio visual.
- [x] 11.2 Hacer que el panel de marca cambie color, titular y copia por rol con transicion, y verificar cliente/trabajador.
  <!-- Cliente violeta / trabajador carbon; titulo y copia con animate-enter. -->
- [x] 11.3 Mostrar siempre el boton de Google y avisar si falta configuracion, y verificar ambos casos.
  <!-- Boton siempre; sin client id muestra aviso al usarlo. -->
- [x] 11.4 Actualizar pruebas de registro/Google y verificar `npm test`.
  <!-- 25 pruebas, incluye cambio de rol y aviso de Google. -->

## 12. Verificacion final

- [x] 12.1 Ejecutar `npm run build` y `npm test` y verificar que ambos pasan.
  <!-- build OK; vitest 25/25. -->
- [x] 12.2 Capturar detalle, registro (ambos roles) y login en claro/oscuro y verificar.
  <!-- detail-light/dark, detail-light-390, detail-assigned-1280, register-cliente/trabajador, login-google. -->
- [x] 12.3 Verificar reduced motion, foco, areas tactiles y anti-slop.
  <!-- reduced: animaciones none; foco global; 44px; anti-slop revisado. -->

## 13. Vista previa de producto y densidad

- [x] 13.1 Crear una vista previa tipo telefono con stepper y los cuatro estados del flujo, y verificar que se ve como la app.
  <!-- AppPreview: marco de telefono, stepper, solicitud, propuesta, asignacion y calificacion. -->
- [x] 13.2 Añadir autoavance, controles de paso y respeto a reduced motion, y verificar ambos modos.
  <!-- Auto cada 3.2s; con reduce el avance se detiene y los controles cambian de etapa. -->
- [x] 13.3 Ampliar el contenedor a `max-w-7xl` y reducir padding de secciones, y verificar a 1280/1440.
- [x] 13.4 Actualizar la landing para usar la vista previa (sin tarjetas flotantes) y verificar responsive.
- [x] 13.5 Capturar landing claro/oscuro con la vista previa y verificar `npm test`/build.
  <!-- build OK; vitest 25/25; capturas landing-{light,dark}-{390,1280}. -->

## 14. Landing estilo app financiera

- [x] 14.1 Rehacer el hero como banda oscura full-bleed con titular grande, CTAs y vista de producto.
  <!-- Full-bleed verificado: ancho del hero = viewport (1280). Glow animado. -->
- [x] 14.2 Crear secciones alternadas texto/visual (publicar, propuestas, cierre) con etiquetas y CTAs.
  <!-- Visuales con lift al hover. -->
- [x] 14.3 Añadir seccion de seguridad oscura, tarjetas de audiencia cliente/trabajador y footer amplio.
  <!-- Banda de confianza con iconos + marquee de oficios; CTA final a dos columnas con tarjetas. -->
- [x] 14.4 Implementar revelado al hacer scroll con fallback visible y reduced motion.
  <!-- IntersectionObserver + timeout de respaldo; reduced muestra todo sin animar. -->
- [x] 14.5 Verificar build/test, capturas claro/oscuro y anti-slop.
  <!-- build OK; vitest 25/25; emoji 0; radios en escala; gradientes solo funcionales. Capturas landing-{light,dark}-{390,1280}. -->

## 15. Tema, gradiente y animacion

- [x] 15.1 Sustituir el hero negro por un gradiente de marca animado con variante clara y oscura.
- [x] 15.2 Hacer la seccion de seguridad y las bandas theme-aware, sin fondos negros forzados en claro.
- [x] 15.3 Ajustar el nav publico a boton outline (login) y filled (crear cuenta).
- [x] 15.4 Aumentar el titular del hero y verificar capturas claro/oscuro.

## 16. Movimiento ligado al scroll

- [x] 16.1 Implementar historia sticky con telefono que cambia de etapa al desplazar, y verificar 1→2→4.
- [x] 16.2 Añadir barra de progreso de lectura y verificar que avanza con el scroll.
- [x] 16.3 Añadir parallax del hero con scroll timeline y fallback sin soporte/reduced motion.
- [x] 16.4 Capturar los pasos de la historia y verificar build/test.

## Workflow follow-up

- Archivar el cambio despues de la revision del producto.
- Sincronizar los specs al archivar.
