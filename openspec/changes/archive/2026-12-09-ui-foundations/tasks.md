# Tasks

## 1. Tokens y tipografia

- [x] 1.1 Instalar fuentes self-host (Fraunces, Instrument Sans, IBM Plex Mono) y verificar que `npm run build` compila con las fuentes cargadas.
- [x] 1.2 Definir tokens de color por rol (canvas, surface, ink, violet, mint, danger, warning) en la configuracion de estilos y verificar que una clase de prueba resuelve el violeta #7656D6.
- [x] 1.3 Definir escala de tipografia (display, title, body, meta, code) y verificar que titulos usan Fraunces y cuerpo usa Instrument Sans.
- [x] 1.4 Declarar la escala de radios (6/10/14/999) y verificar que no hay radios fuera de la escala en los archivos modificados.
- [x] 1.5 Reemplazar neutros frios por calidos y verificar con busqueda que no queden clases `slate-` en los archivos tocados.

## 2. Logo y assets

- [x] 2.1 Crear componente de logo con variante de tinta usando CSS mask sobre el PNG, y verificar que se ve sobre fondo marfil.
- [x] 2.2 Crear variante inverse (marfil, punto menta) y variante mono, y verificar contraste en sus fondos.
- [x] 2.3 Generar favicon con el icono del pin y verificar que el archivo existe y se referencia en el HTML.


## 3. Componentes base

- [x] 3.1 Implementar Button (primario, secundario, peligro) con estados hover, focus, disabled y verificacion visual de cada estado.
- [x] 3.2 Implementar Input con label, error y anillo de foco, y verificar navegacion por teclado.
- [x] 3.3 Implementar Card, StatusDot y VerificationBadge, y verificar que el estado incluye etiqueta textual ademas del color.
- [x] 3.4 Implementar Skeleton, EmptyState, ErrorState y Toast, y verificar que cada uno se renderiza en aislamiento.
- [x] 3.5 Agregar pruebas RTL de los componentes base y verificar que `npm test` pasa.

## 4. Pantalla Solicitudes

- [x] 4.1 Implementar el layout de escritorio (filtros + lista) y verificar render a 1280px sin desbordes.
- [x] 4.2 Implementar el layout movil apilado a 390px y verificar que filtros y tarjetas se apilan y los controles son tactiles.
- [x] 4.3 Integrar estados loading, empty, error y success con datos simulados y verificar cada estado visible.
- [x] 4.4 Verificar wrapping de email y codigo postal largos sin desbordar la tarjeta.
- [x] 4.5 Agregar pruebas RTL de la pantalla (estados y filtros) y verificar que `npm test` pasa.

## 5. Verificacion final

- [x] 5.1 Ejecutar el conteo anti-slop (1 acento, radios en escala, 0 emojis, 0 gradientes, 0 labels duplicados) y verificar el resultado.
  <!-- Radios: action/card/input/pill. Acento: violeta; semanticos: mint/danger/warning. Emojis 0, gradientes 0. -->
- [x] 5.2 Verificar contraste de textos y estados, foco visible y areas tactiles >= 44px.
  <!-- Carbon/marfil ~14:1; blanco/violeta ~5.2:1; carbon/menta ~8:1. Foco global :focus-visible. Inputs y nav min-h-[44px]. -->
- [x] 5.3 Renderizar 390/768/1280 y registrar capturas; documentar que la comparacion 1:1 queda no verificada por falta de imagen objetivo/MCP.
  <!-- Capturas en openspec/changes/ui-foundations/captures/requests-{390,768,1280}.png. Comparacion 1:1 NO verificada. -->
- [x] 5.4 Ejecutar `npm run build` y `npm test` y verificar que ambos pasan.
  <!-- build OK; vitest 12/12 pruebas. -->

## Workflow follow-up

- Vectorizar el logo a SVG (wordmark/pin/dot) en un cambio posterior, con aprobacion de marca. Diferido explicitamente.
- Archivar el cambio despues de la revision del dueno del producto.
- Verificar el resultado archivado y sincronizar los specs.
