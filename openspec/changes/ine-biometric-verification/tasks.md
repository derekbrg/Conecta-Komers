# Tasks

## 1. Spike tecnico (sin datos personales reales)

- [x] 1.1 Con imagenes de muestra oficiales de INE por modelo, comparar OCR por plantillas (Tesseract) vs EasyOCR en exactitud de campos/CIC-OCR y latencia, y probar la lectura QR/barras del reverso con `zxing-cpp`; registrar en `design.md` el motor y umbrales de re-captura elegidos, con tabla de resultados sin imagenes personales.
- [x] 1.2 Comparar deteccion/embeddings faciales (OpenCV YuNet+SFace vs InsightFace) en latencia CPU y estabilidad del puntaje selfie-contra-documento con fixtures sinteticas/de muestra; verificar que solo se fijan umbrales de re-captura tecnica (sin rostro/tamano), nunca de rechazo de identidad.

## 2. Modelo, privacidad y retencion (backend)

- [x] 2.1 Agregar a `Verification` imagenes de anverso/reverso/selfie, modo de captura, resultado de liveness, puntajes, consentimiento (`consent_at`/version), campos extraidos cifrados, `document_hash`, `decided_at` y `purge_at`, con migracion que hashea/cifra el numero legado y lo limpia; verificar con tests de serializer (sin sensibles en respuestas generales).
- [x] 2.2 Servir imagenes solo por endpoints autenticados (admin revisor o titular) desde almacenamiento privado, sin URLs publicas de medio; verificar con tests de acceso permitido/denegado por usuario ajeno.
- [x] 2.3 Crear el comando de purga a 90 dias post-decision (borra imagenes y deja estado, fechas, revisor, puntajes y hashes; nunca pendientes) y fijar `purge_at` al aprobar/rechazar; verificar con tests de purga vencida/no vencida/pendiente.

## 3. Pipeline de procesamiento (backend)

- [x] 3.1 Implementar calidad de captura: deteccion del documento, correccion de perspectiva y calculo de nitidez/brillo/reflejo con errores tecnicos de re-captura sin crear verificacion; verificar con fixtures sinteticas legible/ilegible.
- [x] 3.2 Implementar lectura QR/barras del reverso cuando el modelo lo permite y OCR de campos impresos (nombre, CURP, clave de elector, CIC/OCR, vigencia) con validaciones estructurales, guardando extraidos cifrados y confianza; verificar con fixtures de muestra sin datos personales reales en el repo.
- [x] 3.3 Implementar deteccion facial en INE y selfie, embeddings y similitud (sin persistir embeddings), mas registro del resultado de liveness o la bandera sin-liveness en fallback; verificar con fixtures mismo/distinto rostro y de rostro ausente (re-captura, no rechazo).
- [x] 3.4 Integrar consentimiento, pipeline y alta en el endpoint de envio (INE guiada o fallback) dejando la verificacion en `pending` solo si las capturas son procesables; verificar con tests de envio valido, ilegible sin registro y sin consentimiento.

## 4. Captura en frontend

- [x] 4.1 Crear el componente de captura con consentimiento previo, camara guiada (`getUserMedia` + marco y reto parpadeo/giro con MediaPipe) y fallback de subida de archivos marcado sin-liveness; verificar con tests de estados (permiso denegado → fallback, reto completado, captura ilegible → repetir).
- [x] 4.2 Integrar la captura en el paso de documentos del onboarding y en el perfil del trabajador, conservando “Omitir por ahora” para entrar sin documentos; verificar con tests de omitir/enviar y de que la captura ilegible no avanza.

## 5. Revision administrativa asistida

- [x] 5.1 Mostrar en el panel admin, por verificacion, imagenes frente/reverso/selfie (via endpoints privados), campos extraidos contra los de la cuenta, QR leido, resultado de liveness/fallback y puntajes, manteniendo aprobar/rechazar como decision humana con motivo; verificar con tests de admin (incluido aprobar con puntaje bajo) y de no-admin sin acceso a sensibles.

## 6. Integracion y cumplimiento

- [x] 6.1 Correr suites completas de backend y frontend, build de produccion y lint de archivos tocados; verificar cero fallos nuevos y que ningun log/respuesta de prueba incluye numeros de documento ni campos extraidos.
- [x] 6.2 Checklist E2E sobre PostgreSQL local: captura ilegible pide repetir; envio valido queda pendiente con puntajes y % en 60/80 segun avance; admin aprueba y el trabajador llega a 100% y puede postularse; al simular el vencimiento, la purga elimina imagenes y conserva el expediente minimo.
