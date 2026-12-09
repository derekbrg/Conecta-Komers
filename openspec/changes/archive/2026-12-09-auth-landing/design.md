# Design

## Context

Ver proposal.md - Why. Se parte de `ui-foundations` ya archivado: tokens de color por rol, tipografia Fraunces/Instrument Sans/Plex Mono, escala de radios, componentes primitivos y la pantalla Solicitudes. Falta una landing publica, un login con caracter y una capa de movimiento. No hay generador de imagenes ni MCP Uizze; se documenta la limitacion.

## Goals / Non-Goals

**Goals:**
- Landing publica que explique el producto y convierta sin pedir credenciales primero.
- Login/registro con identidad "papel y tinta" y estados completos.
- Sistema de componentes con variantes y movimiento accesible reutilizable.

**Non-Goals:**
- Cambiar el backend de autenticacion (JWT/Google ya existen).
- Rediseñar Solicitudes/Detalle/Admin.
- Vectorizar el logo o conectar el MCP de pago.

## Decisions

### D1. Landing en `/` con redireccion por sesion
- **Decision**: `/` renderiza la landing para visitantes; con sesion redirige a `/requests`.
- **Rationale**: conserva la URL raiz como entrada comercial y no rompe el flujo existente.
- **Alternativas**: landing en `/home` (descartado: URL menos natural); reemplazar `/requests` (descartado: rompe enlaces).

### D2. Doble CTA por rol
- **Decision**: dos CTAs (cliente/trabajador) que llevan a `/register?rol=cliente|trabajador`.
- **Rationale**: el producto tiene dos audiencias con trabajos distintos; un solo CTA generico diluye la conversion.
- **Alternativas**: un unico "Crear cuenta" (descartado: no segmenta).

### D3. Login de dos paneles
- **Decision**: en escritorio, panel de marca a la izquierda y formulario a la derecha; en movil, solo formulario con marca compacta.
- **Rationale**: da caracter sin sacrificar claridad del formulario; el panel refuerza confianza.
- **Alternativas**: tarjeta centrada (descartado: mas generico); pantalla completa de imagen (descartado: sin assets y pesado).

### D4. Movimiento minimo y con proposito
- **Decision**: entrada de pagina (fade + 8px) y escala 0.98 al presionar; sin animaciones decorativas; `prefers-reduced-motion` desactiva desplazamiento.
- **Rationale**: leyes de movimiento de Uizze: frecuencia alta -> casi imperceptible; respetar reduced motion.
- **Alternativas**: transiciones de ruta elaboradas (descartado: ruido y riesgo de jank); libreria de animacion (descartado: dependencia innecesaria para el alcance).

### D5. Componentes con variantes, no solo primitivas
- **Decision**: Button con `size` (sm/md) y `loading`; Input con `hint` e `icon`; Card con subcomponentes (Header/Body/Footer).
- **Rationale**: evita que cada pantalla reinvente estructura y mantiene consistencia entre landing, login y solicitudes.
- **Alternativas**: seguir con clases sueltas (descartado: es la causa de la inconsistencia actual).

### D6. Categorias con degradacion elegante
- **Decision**: la landing consulta `/categories/`; si falla, muestra un conjunto de mensajes de oficio sin romper.
- **Rationale**: la landing no debe depender de la API para verse completa.

## Risks / Trade-offs

- **[Riesgo] Panel de marca sin imagen** -> Mitigacion: composicion tipografica + motivo del pin con CSS, sin assets externos.
- **[Riesgo] Animaciones causan jank** -> Mitigacion: solo transform/opacity, duraciones <200ms y reduced motion.
- **[Riesgo] Google requiere client id** -> Mitigacion: el boton se muestra; si falta configuracion, el backend responde 503 y la UI informa.
- **[Riesgo] Landing pesada en movil** -> Mitigacion: sin imagenes grandes; secciones ligeras y tipografia como protagonista.
- **[Riesgo] Duplicar identidad entre landing y login** -> Mitigacion: reutilizar tokens y componentes, no valores nuevos.

## Migration Plan

1. Extender componentes (Button/Input/Card) sin romper usos actuales.
2. Crear la landing y montarla en `/`.
3. Rediseñar login/registro.
4. Verificar build, tests y capturas 390/768/1280.
- Rollback: revertir el commit restaura las rutas y pantallas anteriores.

## Open Questions

- ¿La landing usara testimonios o cifras? No: no se inventan datos; solo claims reales del producto.
- ¿Se agregara Google real cuando exista client id? Queda para configuracion de entorno, no para este cambio.
