# Design

## Context

Ver proposal.md - Why. Se parte de los tokens y componentes de `ui-foundations` y `auth-landing` (ambos archivados). La paleta esta aprobada; el problema es la forma y la tipografia, no el color. No hay generador de imagenes ni MCP Uizze; la verificacion 1:1 no es posible.

## Goals / Non-Goals

**Goals:**
- Que la app se sienta moderna y táctil (bloques, pills, elevacion, shell).
- Jerarquia fuerte con sans, sin perder legibilidad.
- Consistencia entre landing, login y pantalla principal.

**Non-Goals:**
- Cambiar flujos o API.
- Detalle/Admin en este cambio.
- Modo oscuro, ilustraciones o assets nuevos.
- Copiar la identidad de Nu o Revolut; solo su lenguaje de interaccion.

## Decisions

### D1. Sans unica, jerarquia por peso
- **Decision**: Instrument Sans para todo; `font-display` pasa a ser un utility sans 700 con tracking negativo. Se retira Fraunces del runtime.
- **Rationale**: el serif era la causa principal de la sensacion "formal". Nu/Revolut usan sans con pesos altos.
- **Alternativas**: mantener Fraunces solo en landing (descartado por pedido de sentir "app"); agregar otra geometrica (descartado: dependencia sin necesidad).

### D2. Escala de forma de app
- **Decision**: cards 20, inputs 14, acciones 999 (pill), sheets 24, chips 999.
- **Rationale**: los radios grandes y los botones pill son la señal mas fuerte de app moderna.
- **Alternativas**: mantener 14 (descartado: se siente documento).

### D3. Superficie blanca + elevacion suave
- **Decision**: tarjetas blancas sobre marfil calido, sombra suave de dos capas, sin borde como unica separacion.
- **Rationale**: hace que las tarjetas "floten" como en apps financieras sin caer en glassmorphism.
- **Alternativas**: bordes finos (descartado: look editorial).

### D4. Shell de app
- **Decision**: movil con barra inferior (Inicio, accion principal, Salir) y escritorio con top bar y avatar.
- **Rationale**: la navegacion es lo que mas hace sentir "app"; una web con nav superior solamente se siente sitio, no app.
- **Alternativas**: solo top bar (descartado); sidebar (descartado para movil-first).

### D5. Bloques de color con moderacion
- **Decision**: bloques violeta profundos en hero/panel de marca y CTA final; menta solo semantica.
- **Rationale**: da energia tipo Nu sin convertir toda la app en morado.
- **Alternativas**: fondo violeta total (descartado: cansa y reduce contraste); gradientes (descartados por anti-slop).

### D6. Movimiento de app
- **Decision**: press scale 0.97, hover lift de 2px en tarjetas interactivas, entrada fade+8px; reduced motion a fade.
- **Rationale**: feedback táctil sin animaciones decorativas.
- **Alternativas**: transiciones de pagina elaboradas (descartado: jank).

## Risks / Trade-offs

- **[Riesgo] Sans en bloques grandes puede verse plano** -> Mitigacion: pesos 700/800 y tracking negativo; contraste de tamaños.
- **[Riesgo] Exceso de radios/pills** -> Mitigacion: escala declarada y respetada; inputs 14, no todo pill.
- **[Riesgo] Barra inferior tapa contenido** -> Mitigacion: padding inferior en main y safe area.
- **[Riesgo] Cambio visual amplio** -> Mitigacion: tokens primero; landing/login/home en este cambio, resto despues.

## Migration Plan

1. Tokens (tipografia, radios, sombras) y utilidades de movimiento.
2. Shell de navegacion.
3. Refrescar landing, login y solicitudes.
4. Verificar build, tests, capturas y anti-slop.
- Rollback: revertir el commit restaura tokens y pantallas anteriores.

### D7. Tema por variables CSS
- **Decision**: los colores pasan a variables CSS (`:root` y `.dark`) y Tailwind las consume; el tema se aplica con la clase `dark` en `<html>`.
- **Rationale**: un solo cambio de clase repinta toda la app sin duplicar `dark:` en cada componente; permite persistir y respetar el sistema.
- **Alternativas**: variantes `dark:` por componente (descartado: cientos de clases y errores); dos hojas de estilo (descartado: duplicacion).

### D8. Animacion con proposito (leyes Uizze)
- **Decision**: entrada escalonada (stagger), shimmer en esqueletos, flotacion lenta del bloque de marca, slide del toast y feedback press/hover. Duraciones <400ms; reduced motion a fade.
- **Rationale**: la frecuencia manda: navegacion diaria casi imperceptible, momentos ocasionales con animacion estandar. Nada decorativo sobre datos que se leen.
- **Alternativas**: libreria de animacion (descartado: peso innecesario); transiciones de ruta elaboradas (descartado: jank).

### D9. Paleta afinada
- **Decision**: violeta mas vivo (#6C4CE0 claro, #9B7BFF en oscuro), menta mas luminosa, carbon casi negro en oscuro. Se mantiene la identidad.
- **Rationale**: el violeta anterior era correcto pero apagado; subir saturacion da energia de app sin caer en el indigo generico.

### D10. Direccion de arte de landing
- **Decision**: hero asimetrico con escena de producto compuesta (solicitud principal + postulacion flotante + sello de verificacion), banda de confianza a ancho completo, pasos con numeros grandes y divisores, bloque de marca con bento interno, marquee de oficios y FAQ con `<details>`. Nada de "todo es una tarjeta con boton".
- **Rationale**: Nu/Revolut alternan escala, bandas y composiciones; la landing debe mostrar el producto, no solo describirlo. Se copia el lenguaje de composicion, no su identidad.
- **Alternativas**: grid de 3 tarjetas (descartado: es lo que se ve basico); testimonios o cifras inventadas (descartado: Uizze prohibe inventar prueba social).

### D11. Stepper de ciclo de vida
- **Decision**: la solicitud se muestra como un ciclo de 5 etapas (publicada, postulaciones, asignada, en curso, calificada) con barra de progreso, etapa activa pulsante y guia contextual. Las acciones (aceptar, completar, calificar) avanzan la etapa y disparan una transicion.
- **Rationale**: el flujo actual no explicaba que pasa despues; un stepper hace visible el estado y la siguiente accion.
- **Alternativas**: solo badges de estado (descartado: ambiguo); wizard separado (descartado: rompe el detalle).

### D12. Registro que cambia con el rol
- **Decision**: el selector de rol es un segmented control con indicador deslizante; al cambiar, el panel de marca cambia color, titular y copia con un crossfade/slide.
- **Rationale**: mas alla del boton, el contexto completo confirma que tipo de cuenta se esta creando.
- **Alternativas**: solo borde activo (descartado: poco claro); paginas separadas por rol (descartado: duplica).

### D13. Google siempre visible
- **Decision**: boton de Google siempre presente; si hay client id usa GIS, si no, muestra un aviso al intentarlo.
- **Rationale**: el usuario quiere ver la opcion desde ahora; el aviso evita un control silenciosamente inerte.
- **Alternativas**: ocultarlo sin config (descartado por pedido).

### D14. Densidad
- **Decision**: contenedor principal de `max-w-5xl` a `max-w-6xl`, con `px-4 sm:px-6`.
- **Rationale**: menos aire lateral en escritorio sin volver ilegibles las lineas.

### D15. Vista previa de producto en el hero
- **Decision**: sustituir las tarjetas flotantes por un marco de telefono con la UI real resumida (stepper, solicitud, propuesta, asignacion, calificacion) que autoavanza cada ~3s y permite elegir el paso; reduced motion desactiva el autoavance.
- **Rationale**: el hero debe mostrar el producto y su interaccion, no piezas sueltas; Nu/Revolut presentan su app, no solo copy.
- **Alternativas**: seguir con tarjetas flotantes (descartado: se ve desordenado y no explica el flujo); captura estatica (descartado: no muestra interaccion).

### D16. Contenedor mas amplio
- **Decision**: `max-w-7xl` en header/main y padding de hero reducido.
- **Rationale**: el usuario percibe demasiado aire lateral; el contenido debe ocupar mas ancho en escritorio.

### D17. Landing inspirada en apps financieras
- **Decision**: hero de marca con gradiente animado full-bleed (violeta/indigo, variante oscura), titular grande y preview de producto; secciones alternadas texto/imagen; seccion de seguridad clara que sigue el tema; dos tarjetas de audiencia tipo planes; footer amplio. Se toma el lenguaje de composicion de Revolut (hero de color, producto, bandas), no su marca ni sus claims.
- **Rationale**: el usuario quiere ese nivel de landing; el hero de color con producto y secciones alternadas se percibe mas premium y evita el negro forzado en modo claro.
- **Alternativas**: hero negro fijo (descartado: se ve mal en claro); copiar textos/marcas (descartado).

### D18. Revelado al desplazar con fallback
- **Decision**: IntersectionObserver agrega visibilidad; si no existe, hay timeout de respaldo; reduced motion muestra todo sin animar.
- **Rationale**: el contenido nunca debe quedar invisible por una animacion (aprendido del bug de `pending`).

### D19. Movimiento ligado al scroll
- **Decision**: historia sticky con el telefono cambiando de etapa segun la seccion mas cercana al centro del viewport; barra de progreso superior; parallax del hero con `animation-timeline: scroll()` cuando el navegador lo soporta. Reduced motion desactiva el parallax.
- **Rationale**: el pedido es el movimiento de componentes tipo Revolut; el scroll debe cambiar el contenido, no solo revelarlo una vez.
- **Alternativas**: solo fade-in por seccion (descartado: demasiado sutil); carrusel horizontal (descartado: menos claro para el flujo).

## Open Questions

- ¿Se agrega un tercer acento (por ejemplo coral) para el modo oscuro o se mantiene violeta + menta? Se mantiene por ahora.
- ¿Se instala el MCP de Uizze para referencias reales? Pendiente de decision de costo.
