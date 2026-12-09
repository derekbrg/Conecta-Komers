# Design

## Context

Ver proposal.md - Why. El stack es React + Vite + Tailwind con tokens de tema claro/oscuro, AppPreview y componentes base ya establecidos. La landing actual usa bandas y tarjetas; este cambio la reemplaza. No hay generador de imagenes ni MCP Uizze; se usan fotografias editoriales libres y se documenta la limitacion.

## Goals / Non-Goals

**Goals:**
- Landing editorial con tipografia protagonista, fotografia de oficios e interfaces de producto.
- Narrativa de 9 secciones con composiciones distintas.
- Navegacion movil real, CTAs a rutas existentes, SEO y accesibilidad.
- Movimiento intencional y sobrio.

**Non-Goals:**
- Cambiar backend, permisos o pagos.
- Inventar planes, premios, testimonios, cobertura o metricas.
- Introducir Next.js u otro stack.

## Decisions

### D1. "Oficio editorial"
- **Decision**: lienzo marfil/blanco, carbón para texto, violeta para marca/accion, menta para detalles positivos; fotografia editorial de oficios combinada con UI de producto.
- **Rationale**: se toma el principio de Revolut de presentar el producto con narrativa y fotografia, no su identidad.
- **Alternativas**: hero violeta generico (descartado por pedido); landing de tarjetas con iconos (descartado).

### D2. Tipografia
- **Decision**: Instrument Sans (familia ya establecida) con H1 68–80px/600, H2 42–52px/600, cuerpo 16–18px, tracking negativo en titulares.
- **Rationale**: cumple el brief y evita introducir otra familia sin necesidad.
- **Alternativas**: Manrope (valida, pero agrega dependencia); Inter (mas generica).

### D3. Paleta exacta
- **Decision**: violeta `#7656D6` (hover `#6346C0`), menta `#55C9B0`, marfil `#F5F2EC`, carbon `#202126`, blanco, gris `#777780`, superficie `#F7F6F9`.
- **Accion en oscuro**: los botones y fondos rellenos usan un token `action` (`#7656D6` en claro, `#5B3FC4` en oscuro) para que el texto blanco mantenga contraste AA (7.11:1 en oscuro). El violeta claro del tema oscuro queda para acentos, iconos y bordes.
- **Rationale**: respeta la identidad y evita que el violeta claro del modo oscuro convierta los botones en texto blanco de bajo contraste.

### D4. Fotografia local
- **Decision**: descargar 2–3 fotografias editoriales libres (Unsplash) como WebP local, con alt, width/height y lazy loading.
- **Rationale**: evita depender de URLs externas y mejora rendimiento; no se inventan personas ni testimonios.
- **Alternativas**: placeholders (descartado: rompe la direccion de arte); imagenes remotas (descartado: fragilidad).

### D5. Estructura por secciones
- **Decision**: header, hero, concepto, categorias, proceso (4 pasos intercalados), profesionales, confianza, CTA final y footer de 6 columnas. Cada seccion con composicion propia.
- **Rationale**: narrativa progresiva, no plantilla uniforme.

### D6. Categorias con estado honesto
- **Decision**: consultar `/categories/`; si no es publico, mostrar Plomeria/Albanileria documentadas como ejemplos y CTA de registro.
- **Rationale**: no inventar categorias ni alterar permisos del backend.

### D7. Sistema de movimiento
- **Decision**: usar **Motion for React** (`motion`, `motion/react`) como única librería de animación. Separar explicitamente:
  - **Scroll-triggered**: `useOnceInView` + variantes de Motion; se ejecuta una vez al entrar.
  - **Scroll-linked**: `useScroll`, `useTransform` y `useSpring`; el progreso depende del scroll.
- **Rationale**: una sola dependencia, animaciones medibles y posibilidad de componer transform/opacity/clip-path sin listeners manuales para todo.
- **Correccion clave**: eliminar el fallback por `setTimeout` del reveal anterior. Ese timeout marcaba todas las secciones como visibles al segundo de cargar, por lo que las animaciones ya habian terminado antes de que el usuario llegara. Sin observador disponible, el contenido se muestra directamente; con observador, solo se revela al entrar.
- **Alternativas**: CSS transitions + IntersectionObserver (funcionaba, pero sin orquestacion ni stagger real); `animation-timeline` (descartado: no progresaba de forma fiable en el navegador de pruebas).

### D8. SEO y accesibilidad
- **Decision**: title, description, Open Graph, HTML semantico, skip link, alt, foco visible, contraste AA, navegacion por teclado, menu movil con aria.

### D9. Scroll-triggered y scroll-linked
- **Decision**:
  - `Reveal` ofrece variantes `up` (44px), `scale` (0.95 + 24px), `fade` y `left/right` (48px), con duracion 750ms y curva `cubic-bezier(0.22, 1, 0.36, 1)`.
  - `StaggerGroup` / `StaggerList` usan `staggerChildren` de Motion: 60–120ms segun el grupo. Se aplica a categorias, pasos, beneficios, confianza, hero y FAQ.
  - `EditorialImage` combina `clip-path: inset(0 0 100% 0)` → `inset(0)` (850ms), escala interna 1.08 → 1 y parallax de 20–28px con escala de seguridad 1.10. El parallax usa `useScroll` con offsets en `vh` para forzar el seguimiento JS de Motion y evitar que una `ViewTimeline` nativa quede congelada.
  - La barra de lectura deriva el progreso de `scrollY` / `scrollYLength`, no de `scrollYProgress`, por la misma razon.
  - `scroll-behavior: smooth` y `scroll-margin-top: 90px` para anclas; nunca se secuestra el scroll.
- **Rationale**: el movimiento debe verse al recorrer, no solo existir en el DOM.
- **Verificacion**: Playwright midio opacidad 0 → 1, stagger de 0/70ms, clip-path 100% → 0%, parallax de -26px a +26px, y el video `landing-walkthrough.mp4` del recorrido completo.

### D10. Hero y proceso narrativo
- **Decision**: el hero entra en fases: eyebrow, cuatro lineas del H1 (44px, 120ms de stagger, 800ms), descripcion/CTA (20px, 600ms), imagen (escala 1.06 → 1, 900ms) y mock de producto. El proceso usa una linea vertical scroll-linked por tramos y un indicador activo calculado por la posicion real de cada paso respecto al 45% del viewport; el mock activo pasa a escala 1/opacidad 1 y los inactivos a 0.985/0.8.
- **Rationale**: narrativa perceptible sin sticky ni scroll hijacking; en movil la linea se oculta y el numero de paso cambia de estado.

### D11. Microinteracciones y navegacion
- **Decision**: botones con elevacion de 2px, flecha que avanza 3px, active scale 0.98 y transiciones de 200ms; tarjetas de categoria con elevacion de 3px y flecha de 4px; header con fondo/sombra al hacer scroll, enlace activo con subrayado animado (`layoutId`) y barra de progreso violeta de 2px. El menu movil usa `AnimatePresence` (entrada/salida), foco al primer enlace y Escape. El acordeon usa altura/opacidad animadas.
- **Rationale**: respuesta clara en elementos interactivos, sin animar everything.

## Risks / Trade-offs

- **[Riesgo] Fotografia libre poco especifica** -> Mitigacion: elegir oficios reales (plomeria/taller) y revisar cada imagen antes de usarla.
- **[Riesgo] Peso de imagenes** -> Mitigacion: WebP, dimensiones acotadas, lazy loading fuera del viewport.
- **[Riesgo] Categorias privadas** -> Mitigacion: estado alternativo honesto.
- **[Riesgo] Exceso de animacion** -> Mitigacion: reveals una sola vez, stagger acotado, parallax maximo 28px, sin bucles ni scroll hijacking.
- **[Riesgo] Contenido oculto si falla el observador** -> Mitigacion: si no existe `IntersectionObserver` o el usuario prefiere movimiento reducido, `Reveal` se muestra visible de inmediato; no hay timeout que consuma las animaciones antes de tiempo.
- **[Riesgo] Peso de Motion** -> Mitigacion: una sola libreria, importada en los componentes que la usan; el bundle de landing queda en ~164 KB gzip y el build pasa.
- **[Riesgo] ViewTimeline nativa congelada** -> Mitigacion: offsets en `vh` y progreso global calculado desde `scrollY` / `scrollYLength`; verificado con Playwright.

## Migration Plan

1. Preparar assets y tokens exactos.
2. Construir header y menu movil.
3. Construir secciones de landing.
4. Integrar rutas y datos disponibles.
5. QA responsive y accesibilidad.
- Rollback: revertir el commit restaura la landing anterior.

## Open Questions

- ¿Se habilitara lectura publica de categorias en el backend? Por ahora se usa estado alternativo.
