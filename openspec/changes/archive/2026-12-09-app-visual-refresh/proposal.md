# Proposal

## Why

La interfaz actual (marfil + Fraunces + bordes finos + radios 6/10/14) se percibe editorial y formal, no como una app moderna de uso diario. El producto necesita el lenguaje visual de apps actuales (tipo Nu o Revolut): tipografia sans con peso, bloques redondeados, botones pill, tarjetas con elevacion, shell de app con navegacion inferior y micro-interacciones.

## What Changes

- Eliminar la tipografia serif del producto y usar sans con pesos altos para jerarquia.
- Introducir una escala de forma "app": cards 20, inputs 14, acciones pill 999, sheets 24.
- Añadir elevacion real a tarjetas y feedback de presion/hover.
- Crear un shell de app: top bar con avatar y navegacion inferior en movil (Inicio, Publicar/Admin, Salir), nav superior en escritorio.
- Refrescar landing, login/registro y la pantalla de solicitudes con bloques de color, tarjetas redondeadas y acciones pill.
- Mantener la paleta aprobada (marfil, carbon, violeta, menta) y la accesibilidad ya establecida.

## Capabilities

### New Capabilities
- `app-visual-system`: lenguaje visual de app moderna (tipografia sans, forma, elevacion, shell de navegacion y movimiento) aplicado a landing, autenticacion y pantalla principal.

### Modified Capabilities
- Ninguna. No cambia comportamiento de API ni de dominios.

## Impact

- Codigo afectado: `frontend/tailwind.config.js`, `frontend/src/index.css`, `frontend/src/components/*`, `frontend/src/pages/{LandingPage,LoginPage,RegisterPage,RequestsPage}.tsx`, `frontend/src/components/Layout.tsx`, `frontend/src/main.tsx`.
- Se retira la dependencia de fuente Fraunces del runtime.
- Sin cambios de API, autenticacion ni base de datos.
- Fuera de alcance: Detalle/Postulacion y Admin (reciben el sistema en un cambio posterior), modo oscuro y vectorizacion del logo.
