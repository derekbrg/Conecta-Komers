# Design

## Context

La verificacion actual (`ver_verifications`) guarda un solo `document_photo`, el numero en claro (`document_number`), estado `pending/verified/rejected` y revision manual del admin. El onboarding y el perfil piden hoy tipo de documento, numero tecleado y una foto opcional. El gate de postulacion ya exige verificacion aprobada y el porcentaje de completitud ya distingue documento enviado vs. aprobado. Esta fase reemplaza la foto suelta por captura frente/reverso + selfie con reto, sin cambiar la autoridad final del admin (ver propuesta).

## Goals / Non-Goals

**Goals:**

- Captura guiada y procesable de INE (anverso, reverso) y selfie con reto de vida ligero, con fallback de archivos.
- Extraccion de campos impresos y lectura de codigos cuando el modelo lo permite, con puntajes visibles para el admin.
- Datos sensibles cifrados/hasheados, imagenes en almacenamiento privado y borrado programado a 90 dias de la decision.
- Ningun rechazo automatico de identidad: solo re-captura tecnica obligatoria.

**Non-Goals:**

- Proveedor externo de identidad/biometria en esta fase (sin costo por verificacion ni envio de documentos a terceros).
- Aprobacion o rechazo automaticos por score, OCR o match facial.
- Redisenar el alta manual de RFC (queda como ruta existente fuera de este alcance).
- Video fluido al servidor: se capturan imagenes fijas guiadas en el cliente; no se transmite video continuo.

## Decisions

### D1. Captura en el navegador con guia y fallback de archivos

En frontend se usa `getUserMedia` con marco guia para anverso/reverso y deteccion de rostro en vivo con MediaPipe Face Landmarker (parpadeo por apertura/cierre de ojos y giro de cabeza por poses) para el reto activo. Si no hay camara o permiso, se ofrecen inputs de archivo equivalentes y la captura se marca `sin-liveness`. La calidad final la decide el servidor (D2), no solo el cliente. Una ruta manual/asistida por admin queda como alternativa accesible cuando el reto no puede realizarse, marcada en la revision.

Alternativas: solo subida de archivos (rapida pero sin guia ni defensa basica contra pantalla) y SDK nativo (fuera del alcance web/movil-first actual).

### D2. Pipeline de servidor por etapas, con re-captura tecnica

Al enviar, el servidor procesa en orden y puede pedir repetir la captura sin crear verificacion utilizable si una etapa tecnica falla: (1) decodificacion y normalizacion de imagenes; (2) deteccion del documento, correccion de perspectiva y metricas de nitidez/brillo/reflejo (OpenCV); (3) lectura de QR/barras del reverso (`zxing-cpp`, con `pyzbar` como respaldo) — su ausencia en modelos viejos no bloquea por si sola; (4) OCR de campos impresos y linea OCR/CIC (motor a fijar con un spike previo entre Tesseract por zonas de plantilla y EasyOCR, segun exactitud/latencia con imagenes de muestra oficiales) con validaciones estructurales de CURP/clave/CIC; (5) rostro: deteccion/recorte de la foto de la INE y de la selfie, embeddings y similitud coseno. Los umbrales de (2) y de deteccion facial son de **re-captura tecnica** (ilegible/sin rostro/muy pequeno), nunca de rechazo de identidad.

**Resultado del spike (2026-12-14, muestras oficiales publicas del portal INE y foto real del repo):** el reverso de muestra (1386px) lee con `zxing-cpp` en ~0.08s un Code128 y dos QR de ~2.5 KB (contenido cifrado, no interpretado) mas un QR chico de servicios; el anverso web (639px, silueta ilustrativa sin rostro real) no activa el detector facial, comportamiento esperado. OCR de imagen completa con Tesseract tardo 2.0–2.7s con confianza media ~67 y sin aciertos de regex CURP/clave por resolucion del especimen: el pipeline debe recortar por zonas y normalizar tamano antes del OCR, no usar la imagen completa ingenua. En foto real del repo, YuNet detecto el rostro (~0.1–0.5s segun upscaling) y SFace dio coseno 0.982 entre la misma persona con variante de brillo (~0.05s). Decision v1: OpenCV + YuNet/SFace, `zxing-cpp` y Tesseract (spa+eng) por zonas con validaciones estructurales; EasyOCR se descarta en v1 por peso/latencia en CPU compartido y queda como alternativa si las capturas reales rinden por debajo de lo aceptable. Umbrales tecnicos iniciales de re-captura: varianza laplaciana < 100, brillo medio < 40 (sin techo superior: el documento real es claro y lo vacio lo caza la nitidez), lado menor < 600px, o sin rostro detectable / rostro < 8% del area.

Alternativa descartada: OCR solo en el cliente — inconsistente entre dispositivos y facil de manipular.

### D3. Modelo de datos: imagenes separadas, extraidos cifrados, duplicados por hash

`Verification` suma: `document_front`, `document_back`, `selfie_image` (reemplazan funcionalmente al `document_photo` legado, que se conserva para registros previos), `capture_mode` (`live`/`upload`) y `liveness_passed` (nullable), `consent_at` + `consent_version`, puntajes (`ocr_confidence`, `qr_read`, `face_match_score`), y campos sensibles cifrados a nivel aplicacion (nombre extraido, CURP, clave de elector, CIC/OCR, vigencia como fecha) mas `document_hash` HMAC-SHA256 con pepper de entorno para detectar la misma INE en otra cuenta sin guardar el numero. El numero tecleado deja de persistirse en claro: la migracion lo hashea/cifra y lo limpia. Los embeddings **no se persisten**: el match se calcula en el procesamiento y solo queda el puntaje. Se agrega `decided_at` (aprobacion y rechazo) y `purge_at = decided_at + 90 dias`.

### D4. Almacenamiento privado y acceso por endpoints autenticados

Las imagenes viven fuera del serving publico de `MEDIA_URL`: el serializer no expone rutas de archivo y la revision admin/del titular consume endpoints autenticados que sirven cada imagen validando permiso (admin o dueño). Los campos extraidos sensibles solo se incluyen en la respuesta de revision administrativa. Logs y errores nunca incluyen numeros, CURP ni puntajes ligados a identificadores en claro.

### D5. Decision administrativa asistida

El panel admin muestra lado a lado imagenes, campos extraidos vs. datos de la cuenta, resultado de liveness (o bandera sin-liveness), QR leido y puntajes. Aprobar/rechazar siguen siendo acciones explicitas del admin y fijan `decided_at`, `verified_by/at` y `purge_at`. Un puntaje bajo puede motivar rechazo humano, pero el sistema no rechaza solo.

### D6. Purga programada a 90 dias

Comando de gestion idempotente (`purge_expired_verification_images`) que, para verificaciones decididas con `purge_at` vencido, elimina los archivos (frente, reverso, selfie y foto legada si existe) y conserva estado, fechas, revisor, puntajes y hashes. Las verificaciones pendientes nunca se purgan. Se documenta su ejecucion diaria (cron/CI) como paso operativo posterior.

### D7. Vendor externo solo como fase posterior condicionada

Si el fraude detectado, el volumen de revision o los falsos rechazos lo justifican, una fase posterior puede contratar un proveedor (documento + liveness + anti-spoof) reutilizando este modelo de datos y dejando los campos de proveedor/puntajes de terceros en columnas anulables ya previstas. En esta fase no se envia ningun documento a terceros.

## Risks / Trade-offs

- [Modelos de INE heterogeneos y QR cifrado/opaco] → El pipeline no depende de decodificar el QR: usa OCR/impresos y trata el QR como senal adicional; un spike con muestras oficiales por modelo fija plantillas y expectativas antes de construir el panel.
- [OCR con errores (acentos, campos pegados)] → Validaciones estructurales (CURP/clave/CIC) y comparativa visible para el admin; el dato extraido nunca sustituye por si solo la decision.
- [Suplantacion con foto de pantalla o selfie falsa en fallback] → Reto activo en vivo, bandera sin-liveness en fallback y decision humana; el riesgo residual se acepta y se reevalua contra D7.
- [Sesgos y falsos rechazos del match facial] → Sin rechazo automatico: el puntaje es orientativo y el admin ve ambos rostros; rutas manuales para quien no pueda hacer el reto.
- [Datos biometricos sensibles (LFPDPPP)] → Consentimiento previo, cifrado, acceso minimo, sin logs con identificadores y borrado a 90 dias; el aviso de privacidad debe existir antes de pedir la primera captura.
- [Costo CPU del procesamiento (OCR/embeddings)] → Imagenes acotadas en tamano, modelos pequenos y procesamiento en el alta (con loader); si la latencia crece, se mueve a tarea asincrona sin cambiar el contrato.

## Migration Plan

1. Spike tecnico acotado (muestras oficiales sin datos personales reales): plantillas OCR por modelo, legibilidad QR por modelo y latencia de embeddings; registrar la decision de motor/umbrales en la implementacion.
2. Backend: campos/migracion (incluido hashear y limpiar el numero legado en claro), pipeline, almacenamiento privado, endpoints de imagenes y comando de purga, con tests usando fixtures sinteticas.
3. Frontend: consentimiento, captura guiada/fallback y reto en onboarding y perfil; admin con comparativa y puntajes.
4. Verificacion E2E: captura ilegible pide repetir; envio valido queda pendiente con puntajes; admin aprueba y el trabajador llega a 100% y puede postularse; purga simulada elimina imagenes conservando el expediente minimo.
5. Rollback: revertir codigo; los campos nuevos anulables y los archivos legados no se destruyen al revertir, y las verificaciones historicas siguen legibles por su ruta anterior.
