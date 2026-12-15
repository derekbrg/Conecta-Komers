# Proposal

## Why

Hoy verificar a un trabajador depende de una foto suelta y un numero tecleado en claro, revisados manualmente: no hay captura guiada del documento, ni lectura de sus datos, ni prueba de que la persona presente es la de la INE. Para que la verificacion sea confiable (y sostenga la regla de que solo trabajadores verificados se postulan) se necesita un flujo de escaneo frente/reverso con extraccion de datos y selfie con reto de vida, asistido por puntajes pero decidido por el administrador, con datos sensibles cifrados y borrado programado.

## What Changes

- Captura guiada de la INE en el onboarding/perfil del trabajador: camara en vivo con marco guia para anverso y reverso, con fallback de subida de archivos cuando no hay camara o permiso. La captura ilegible (borrosa, con brillo, sin documento ni rostro detectable) obliga a repetirla y no crea una verificacion utilizable.
- Procesamiento en servidor de cada cara: deteccion de bordes y calidad de imagen, lectura de codigos QR/barras del reverso cuando el modelo lo permite, y extraccion OCR de campos impresos (nombre, CURP, clave de elector, CIC/OCR, vigencia) con validaciones estructurales.
- Selfie con reto de vida activo ligero en el navegador (parpadeo y giro de cabeza) y comparacion facial selfie-contra-foto-de-la-INE con puntaje; en fallback de archivo la selfie se marca como sin-liveness para revision reforzada. Ningun puntaje aprueba o rechaza identidad por si solo.
- Revision administrativa asistida: el admin ve frente, reverso y selfie, los campos extraidos contra los declarados y los puntajes, y mantiene la decision final de aprobar/rechazar.
- Datos sensibles protegidos: consentimiento expreso registrado, numero de documento y campos extraidos sin texto plano (hash para unicidad + cifrado), imagenes en almacenamiento privado accesible solo por admin/dueño, nada sensible en logs ni en respuestas generales.
- Retencion limitada LFPDPPP: a los 90 dias de la decision se eliminan imagenes, selfie y embeddings; se conserva el expediente minimo (estado, fechas, revisor, puntajes y hashes).
- **BREAKING**: para INE, el envio deja de aceptar una sola foto + numero tecleado como flujo principal; el alta historica por foto unica queda como compatibilidad de lectura para registros previos, no como camino nuevo.
- Fase 1 sin proveedor externo de identidad: procesamiento propio open-source en nuestros servidores. Un vendor especializado queda como fase posterior solo si fraude o volumen lo justifican.

## Capabilities

### New Capabilities
- Ninguna nueva: la verificacion de identidad ya es la capacidad `verifications` y el paso de documentos vive en `user-onboarding`.

### Modified Capabilities
- `verifications`: el envio pasa de foto+numero manual a captura frente/reverso+selfie con reto, extraccion OCR/QR, puntajes, decision administrativa asistida, proteccion de datos sensibles y borrado programado a 90 dias.
- `user-onboarding`: el paso opcional de documentos del trabajador usa la captura guiada INE (o su fallback) en lugar de una foto suelta.

## Impact

- **Backend**: `ver_verifications` (nuevos campos de imagenes frente/reverso/selfie, datos extraidos cifrados, hashes, puntajes, consentimiento y fecha de purga), migraciones, pipeline de procesamiento (OpenCV, lectura QR, OCR, embeddings faciales), almacenamiento privado de imagenes, comando de purga, serializers/vistas de verificacion y tests con fixtures sin datos personales reales.
- **Frontend**: captura en vivo con `getUserMedia` y deteccion de rostro en el navegador, fallback de subida, paso de documentos del onboarding y del perfil, y panel admin con comparativa de campos y puntajes.
- **Dependencias**: procesamiento open-source en servidor (sin costo por verificacion y sin enviar documentos a terceros en esta fase); el uso de un vendor queda fuera de alcance hasta una fase posterior decisionada.
- **Privacidad/cumplimiento**: aviso y consentimiento previo, minimizacion (solo campos necesarios), cifrado en reposo, acceso restringido y borrado a los 90 dias post-decision.
