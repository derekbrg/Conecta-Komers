# Proposal

## Why

El frontend actual funciona pero usa una estética genérica de dashboard (slate + azul índigo, tarjetas uniformes, estados pobres). Conecta Komers necesita una identidad propia basada en su paleta aprobada (marfil, carbón, violeta, menta), su logo (pin + monograma CK) y una experiencia móvil-first para clientes y trabajadores en campo. Este cambio establece las bases visuales antes de rediseñar el resto de pantallas.

## What Changes

- Definir tokens de diseño (color, tipografía, radios, espaciado, profundidad) derivados de la paleta aprobada.
- Incorporar la tipografía editorial: Fraunces (display), Instrument Sans (UI) e IBM Plex Mono (códigos).
- Definir variantes del logo: primario a dos tonos, inverse y mono, con favicon.
- Implementar componentes base con estados completos (botón, input, tarjeta, status dot, badge de verificación, skeleton, empty, error, toast).
- Rediseñar la pantalla de Solicitudes (listado + filtros) con layout responsive 390/768/1280 y ciclo de estados.
- Aplicar las reglas anti-slop de Uizze: un acento de acción, una familia de grises cálidos, escala de radios única, cero emojis, cero gradientes sin razón, estados completos.

## Capabilities

### New Capabilities
- `ui-foundations`: fundamentos visuales y de interacción del frontend (tokens, tipografía, logo, componentes base, estados y layout responsive de la pantalla Solicitudes).

### Modified Capabilities
- Ninguna. No cambia comportamiento de la API ni de los dominios existentes.

## Impact

- Código afectado: `frontend/tailwind.config.js`, `frontend/src/index.css`, `frontend/src/components/*`, `frontend/src/pages/RequestsPage.tsx`, `frontend/src/assets/*`.
- Dependencias nuevas: fuentes locales (Fraunces, Instrument Sans, IBM Plex Mono) vía Fontsource.
- Sistema de diseño: introduce tokens reutilizables para futuras pantallas.
- Sin cambios de API, autenticación ni base de datos.
- Fuera de alcance: rediseño de Detalle/Postulación, Panel Admin, login/registro, integración del MCP de Uizze y generación de imágenes de referencia.
