# Proposal

## Why

Hoy no existe una pagina publica: la ruta raiz lleva directo a solicitudes y, sin sesion, a un login basico. Conecta Komers necesita presentar su propuesta de valor antes de pedir credenciales, y el login debe heredar la identidad "papel y tinta" ya establecida. Ademas, las primitivas actuales no forman un sistema de componentes ni incluyen movimiento, por lo que la experiencia se siente plana y se rompe entre pantallas.

## What Changes

- Crear una landing publica en `/` con hero, como funciona, categorias, confianza (verificacion y calificacion bilateral) y CTAs para cliente y trabajador.
- Rediseñar `/login` y `/registro` con layout de marca, Google, mostrar/ocultar contrasena y estados completos.
- Ampliar el sistema de componentes: Button con tamaños y loading, Input con hint/icono, Card compuesta.
- Introducir movimiento sutil y accesible: entrada de pagina, feedback de presion y respeto a `prefers-reduced-motion`.
- Ajustar rutas: `/` publica para visitantes; con sesion activa redirige a `/requests`.

## Capabilities

### New Capabilities
- `public-landing`: pagina publica que explica el producto y dirige a registro/login o a solicitudes segun la sesion.
- `auth-experience`: experiencia de login y registro con identidad de marca, Google, estados y movimiento accesible.

### Modified Capabilities
- Ninguna. No cambia comportamiento de API ni de dominios.

## Impact

- Codigo afectado: `frontend/src/App.tsx`, `frontend/src/pages/LoginPage.tsx`, `frontend/src/pages/RegisterPage.tsx`, nuevos componentes y `frontend/src/index.css`.
- Sin cambios de API, autenticacion backend ni base de datos.
- Fuera de alcance: rediseño de Solicitudes/Detalle/Admin (ya cubiertos por ui-foundations), vectorizacion del logo y conexion del MCP de Uizze.
