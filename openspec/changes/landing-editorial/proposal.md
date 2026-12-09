# Proposal

## Why

La landing actual funciona, pero se siente como una sucesión de bandas y tarjetas. Conecta Komers necesita una presentación editorial de producto, con tipografía protagonista, fotografía de oficios, interfaces reales y una narrativa progresiva al nivel de una app consolidada. Este cambio rehace la landing completa sin cambiar el backend.

## What Changes

- Nuevo header con navegación central y menú móvil funcional.
- Hero editorial con titular grande, fotografía de oficio e interfaz de producto superpuesta (datos de ejemplo identificados como ilustrativos).
- Sección de concepto, categorías (catálogo o estado alternativo honesto), proceso de 4 pasos, sección para profesionales, confianza/transparencia, CTA final y footer de 6 columnas.
- Movimiento intencional: aparición al entrar en viewport, stagger, hover/press y transiciones de 150–300 ms; sin scroll hijacking ni animaciones infinitas.
- SEO y accesibilidad: HTML semántico, metadatos, alt, foco visible, contraste AA y navegación por teclado.
- Paleta y logotipo oficiales respetados.

## Capabilities

### New Capabilities
- `landing-experience`: presentación pública de Conecta Komers con narrativa editorial, navegación responsive, secciones de producto, confianza, CTAs reales y accesibilidad.

### Modified Capabilities
- Ninguna. No cambia comportamiento de API ni de dominio.

## Impact

- Código afectado: `frontend/index.html`, `frontend/src/pages/LandingPage.tsx`, `frontend/src/components/Layout.tsx`, nuevos componentes de landing y assets de imagen.
- Sin cambios de backend; se consumen endpoints existentes cuando están disponibles.
- Fuera de alcance: pricing/planes (no existen), testimonios, premios, estadísticas inventadas, pagos dentro de la plataforma.
