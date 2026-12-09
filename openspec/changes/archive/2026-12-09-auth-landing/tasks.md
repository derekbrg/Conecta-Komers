# Tasks

## 1. Sistema de componentes y movimiento

- [x] 1.1 Extender Button con tamaños sm/md y estado loading, y verificar con pruebas RTL que loading deshabilita el boton.
- [x] 1.2 Extender Input con hint e icono opcional, y verificar que el error se anuncia con aria-describedby.
- [x] 1.3 Crear Card compuesta (Card.Header, Card.Body, Card.Footer) y verificar que Solicitudes sigue renderizando sin cambios.
- [x] 1.4 Definir utilidades de movimiento (entrada fade+8px, press scale 0.98) y verificar que `prefers-reduced-motion` elimina el desplazamiento.
- [x] 1.5 Actualizar las pruebas de componentes y verificar que `npm test` pasa.

## 2. Landing publica

- [x] 2.1 Montar la landing en `/` con redireccion a `/requests` cuando hay sesion, y verificar ambos casos.
- [x] 2.2 Implementar hero con CTA por rol (cliente/trabajador) y verificar que el registro recibe el rol preseleccionado.
- [x] 2.3 Implementar secciones "como funciona" y confianza (verificacion + calificacion bilateral), y verificar el contenido visible.
- [x] 2.4 Cargar categorias desde la API con degradacion elegante si falla, y verificar que la pagina no se rompe.
- [x] 2.5 Ajustar la landing a 390px (secciones apiladas, CTAs tactiles) y verificar sin desbordes.
- [x] 2.6 Agregar pruebas RTL de la landing (render, CTA y fallback de categorias) y verificar que `npm test` pasa.

## 3. Autenticacion rediseñada

- [x] 3.1 Rediseñar login con panel de marca en escritorio y una columna en movil, y verificar layout en ambos anchos.
- [x] 3.2 Agregar mostrar/ocultar contrasena y boton de Google, y verificar que el toggle conserva el valor.
- [x] 3.3 Implementar estados de envio y error con mensaje claro, y verificar que no permite doble envio.
- [x] 3.4 Rediseñar registro con rol preseleccionado desde la URL y validacion de campos, y verificar el flujo cliente/trabajador.
- [x] 3.5 Agregar pruebas RTL de login y registro, y verificar que `npm test` pasa.

## 4. Verificacion final

- [x] 4.1 Ejecutar `npm run build` y `npm test` y verificar que ambos pasan.
  <!-- build OK; vitest 19/19. -->
- [x] 4.2 Ejecutar el conteo anti-slop (1 acento, radios en escala, 0 emojis, 0 gradientes, 0 labels duplicados) y verificar el resultado.
  <!-- Radios: action/card/input/pill. Acento: violeta + semanticos. Emojis 0, gradientes 0. -->
- [x] 4.3 Renderizar landing y login a 390/768/1280 y registrar capturas de evidencia.
  <!-- Capturas en openspec/changes/auth-landing/captures/ (landing y login). -->
- [x] 4.4 Verificar contraste, foco visible, areas tactiles >= 44px y reduced motion.
  <!-- Botones/inputs 44px; foco global; reduced motion cambia enter-up -> enter-fade. Comparacion 1:1 no verificada. -->

## Workflow follow-up

- Archivar el cambio despues de la revision del producto.
- Sincronizar los specs al archivar.
