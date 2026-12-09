# Design

## Context

Ver proposal.md - Why. Estado actual: frontend React 19 + Vite 8 + Tailwind 3 con una paleta generica (slate + azul). Existe una paleta aprobada y un logo en PNG blanco sobre transparente. No hay generador de imagenes ni MCP de Uizze disponible en este entorno, por lo que no se puede producir una referencia visual 1:1; se documenta esa limitacion (politica Uizze).

## Goals / Non-Goals

**Goals:**
- Tokens reutilizables que cualquier pantalla futura herede sin reinventar colores ni tipografia.
- Identidad reconocible sin el copy (paleta + tipo + sellos).
- Pantalla Solicitudes completa en estados y responsive.

**Non-Goals:**
- Rediseñar Detalle/Postulación, Admin, Login/Registro (cambios posteriores).
- Instalar el MCP de pago ni generar imagenes de referencia.
- Cambiar comportamiento de API o modelos.

## Decisions

### D1. Direccion "papel y tinta"
- **Decision**: marfil como lienzo, carbon como tinta, violeta como acento de accion, menta como semantico de verificacion.
- **Rationale**: usa la paleta aprobada, se diferencia del dashboard azul generico y conecta con el motivo del pin/ubicacion.
- **Alternativas**: mantener slate/indigo (descartado: slop), direccion "barrio" de bloques de color (descartado: alto riesgo de slop y ruido en pantallas operativas).

### D2. Tipografia
- **Decision**: Fraunces (display), Instrument Sans (UI), IBM Plex Mono (codigos/CP).
- **Rationale**: el serif editorial aporta caracter y contrasta con el wordmark sans geométrico; Instrument Sans evita el default Inter; mono da tratamiento de dato al CP.
- **Alternativas**: Bricolage Grotesque + Instrument Sans (mas digital, menos artesanal); Inter/Poppins (descartado por generico).
- **Implementacion**: self-host via Fontsource para evitar dependencia de Google Fonts en runtime.

### D3. Un acento + semanticos
- **Decision**: violeta es el unico acento de accion; menta/danger/warning son semanticos.
- **Rationale**: ley anti-slop "one accent, locked"; evita que la interfaz derive en arcoiris de estados.
- **Alternativas**: violeta y menta como co-acentos (descartado: compiten y rompen la jerarquia).

### D4. Neutros calidos
- **Decision**: eliminar `slate` frio; usar marfil/carbon y tintes calidos.
- **Rationale**: ley "one grey family"; el frio choca con el marfil.

### D5. Escala de forma declarada
- **Decision**: inputs 6, botones 10, tarjetas 14, chips 999.
- **Rationale**: ley "shape lock"; el logo es redondeado, pero una UI toda "pill" se siente generica.

### D6. Estados por defecto
- **Decision**: cada vista de datos implementa loading (skeleton), empty (con accion), error (con reintento) y success (toast).
- **Rationale**: el fallo mas comun de UI generada es solo mostrar el happy path.

### D7. Logo
- **Decision**: variantes primaria (wordmark carbon, pin violeta, punto menta), inverse (marfil, punto menta) y mono. Corto plazo: CSS mask del PNG; objetivo: SVG vectorizado.
- **Rationale**: el PNG blanco es invisible sobre marfil; el mask desbloquea el avance sin asset nuevo.
- **Alternativas**: solo usar el logo sobre carbon (descartado: limita el layout).

## Risks / Trade-offs

- **[Riesgo] Violeta se acerca al indigo "AI-default"** -> Mitigacion: uso plano, sin gradiente ni glow; el caracter viene de la tipografia y el papel, no del color.
- **[Riesgo] Menta con bajo contraste** -> Mitigacion: menta solo como relleno con texto carbon; nunca texto menta sobre marfil.
- **[Riesgo] Fuentes self-host agregan peso** -> Mitigacion: subset y pesos minimos (Fraunces 600/700, Instrument 400/500/600, Plex Mono 500).
- **[Riesgo] Logo raster escalado** -> Mitigacion: CSS mask ahora; vectorizar a SVG en tarea posterior.
- **[Riesgo] Sin referencia visual verificable** -> Mitigacion: declarar la limitacion; la verificacion 1:1 queda pendiente hasta tener render o MCP.
- **[Riesgo] Rediseñar solo Solicitudes crea inconsistencia con otras pantallas** -> Mitigacion: tokens y componentes base se aplican a toda la app en tareas posteriores; este cambio deja el sistema listo.

## Migration Plan

1. Introducir tokens en la configuracion de estilos sin borrar los actuales.
2. Migrar componentes base y la pantalla Solicitudes.
3. Verificar estados y responsive.
4. Aplicar el sistema al resto de pantallas en cambios posteriores.
- Rollback: los tokens nuevos son aditivos; revertir el commit restaura la UI anterior.

## Open Questions

- ¿El wordmark final sera una recreacion SVG fiel o una version simplificada aprobada por el dueno de marca?
- ¿Se contratara el MCP de Uizze para verificar referencias reales antes del pulido final?
