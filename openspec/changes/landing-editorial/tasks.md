# Tasks

## 1. Assets y sistema visual

- [x] 1.1 Descargar 2–3 fotografias editoriales de oficios como WebP local, con alt y dimensiones, y verificar que cargan.
  <!-- technician 1400x934, worker 1400x927, plumber 1400x1050. -->
- [x] 1.2 Ajustar la paleta a los HEX oficiales y la escala tipografica (H1 68–80, H2 42–52) sin romper el tema oscuro.
- [x] 1.3 Verificar contraste AA de texto, botones y estados en claro y oscuro.
  <!-- ink/canvas 14.38; ink-2/canvas 6.04; blanco/action 5.16 en claro y 7.11 en oscuro; action-hover 5.38; violet-strong/canvas 5.93 claro y 6.20 oscuro; violet-strong/violet-soft 5.13 en oscuro. -->

## 2. Navegacion

- [x] 2.1 Implementar header con logo, navegacion central (Servicios, Como funciona, Profesionales, Confianza) y acciones.
- [x] 2.2 Implementar menu movil funcional con apertura, cierre, teclado y foco.
  <!-- Verificado: abre, navega a ancla, cierra al elegir y con Escape. -->
- [x] 2.3 Verificar que todos los enlaces llevan a rutas o anclas existentes.
  <!-- Legal queda como texto "en preparacion"; no hay rutas ficticias. -->

## 3. Contenido de la landing

- [x] 3.1 Construir hero editorial con titular, copy, dos CTAs, fotografia e interfaz de producto marcada como ejemplo.
- [x] 3.2 Construir seccion de concepto "Un problema menos. Una conexion mas." con composicion distinta al hero.
- [x] 3.3 Construir categorias con catalogo o estado alternativo honesto, en composicion editorial.
  <!-- El endpoint requiere sesion; el visitante ve Plomeria/Albanileria documentadas y aviso honesto. -->
- [x] 3.4 Construir proceso de 4 pasos con interfaces de producto alternadas.
- [x] 3.5 Construir seccion para profesionales con fotografia, beneficios y CTA.
- [x] 3.6 Construir confianza/transparencia (verificacion, valoraciones, privacidad, pago directo).
- [x] 3.7 Construir CTA final y footer de 6 columnas con rutas reales y copyright.

## 4. Movimiento, SEO y accesibilidad

- [x] 4.1 Implementar reveal/stagger/hover con reduced motion y fallback visible.
- [x] 4.2 Añadir title, description, Open Graph, HTML semantico, skip link y alt.
- [x] 4.3 Verificar foco visible, navegacion por teclado y contraste.

## 5. QA

- [x] 5.1 Ejecutar `npm run build` y `npm test` y verificar que ambos pasan.
  <!-- build OK; vitest 25/25. -->
- [x] 5.2 Revisar 1440, 1280, 1024, 768, 390 y 360 sin desbordes.
  <!-- scrollWidth <= innerWidth en los seis tamanos. -->
- [x] 5.3 Capturar la landing en claro/oscuro y registrar evidencia.
  <!-- landing-light-full.png, landing-dark-full.png, mobile-home.png, mobile-menu-*.png. -->
- [x] 5.4 Revisar que no haya errores de consola, enlaces ficticios ni claims inventados.
  <!-- Sin errores en la pagina; no se consulta categorias sin sesion para evitar 401. -->

## 6. Sistema de animaciones con Motion

- [x] 6.1 Instalar `motion` y migrar `Reveal` a Motion; eliminar el fallback por timeout que consumia todas las animaciones al segundo de cargar.
  <!-- useOnceInView: sin timeout; si no hay IntersectionObserver, muestra contenido. -->
- [x] 6.2 Implementar la secuencia del hero: header, eyebrow, 4 lineas del H1 (44px, stagger 120ms, 800ms), descripcion/CTA (20px), imagen (escala 1.06 -> 1) y mock.
  <!-- hero-01-before / hero-02-during / hero-03-after; video-hero-entrance.png. -->
- [x] 6.3 Implementar variantes up/scale/fade/left/right y `StaggerGroup`/`StaggerList` con Motion.
  <!-- categories-01-before: opacidades 0.66 / 0.095 / 0; durante: 0.99 / 0.97 / 0.88. -->
- [x] 6.4 Implementar `EditorialImage`: clip-path 850ms + escala 1.08 -> 1 + parallax 20–28px con escala 1.10.
  <!-- clip 100% -> 0.98%; parallax -26px -> +26px. -->
- [x] 6.5 Implementar el proceso narrativo: linea dibujada por tramos con `useScroll`/`useTransform` y paso activo por posicion real al 45% del viewport.
  <!-- process-step-1..4; en cada uno el badge activo y el mock pasan a primer plano. -->
- [x] 6.6 Header con fondo/sombra al scroll, enlace activo con subrayado `layoutId` y barra de progreso de lectura derivada de `scrollY`.
  <!-- nav activo: Servicios / Como funciona / Para profesionales / Confianza; barra 0.17 a 0.86. -->
- [x] 6.7 Microinteracciones: botones (-2px, flecha +3px, active 0.98), tarjetas (-3px, flecha +4px), FAQ altura/opacidad y menu movil con `AnimatePresence`.
  <!-- Hover/active/arrow medidos; menu abre, enfoca el primer enlace y cierra con Escape. -->
- [x] 6.8 Verificar `prefers-reduced-motion`: contenido visible al instante, sin parallax, linea completa y menu/acordeon sin animacion.
  <!-- reduced-motion-hero.png, reduced-motion-process.png; transforms none. -->
- [x] 6.9 Ajustar contraste del modo oscuro con el token `action` y overlay negro en categorias.
  <!-- blanco/action 7.11; overlay linear-gradient(black 0.85, 0.35, 0). -->

## 7. Evidencia visual

- [x] 7.1 Capturar hero, concepto, categorias, proceso, FAQ y menu movil en momentos antes/durante/despues.
  <!-- hero-*, concept-*, categories-*, process-step-*, faq-*, mobile-menu-*. -->
- [x] 7.2 Grabar el recorrido completo en video.
  <!-- landing-walkthrough.mp4 (1280x900, ~11s) + frames video-*.png. -->
- [x] 7.3 Verificar con Playwright: stagger, clip-path, parallax, linea del proceso, hover/press, menu movil, reduced motion y overflow.
  <!-- Ver seccion 7 del reporte y design.md D9–D11. -->
- [x] 7.4 Auditar con Lighthouse en escritorio: accesibilidad, buenas practicas y SEO al 100; sin botones anidados en enlaces.
  <!-- report.html / report.json en lighthouse/. Agentic Browsing 50: faltan llms.txt y ARD, fuera del alcance de este cambio. -->

## Workflow follow-up

- Archivar el cambio despues de la revision del producto.
- Sincronizar los specs al archivar.
