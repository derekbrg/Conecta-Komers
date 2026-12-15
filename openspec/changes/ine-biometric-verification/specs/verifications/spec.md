# Spec Delta

## MODIFIED Requirements

### Requirement: Envio de documentos de verificacion
El sistema SHALL permitir al trabajador enviar su INE mediante captura guiada de anverso y reverso mas selfie con reto de vida, o con subida de archivos como alternativa, previo consentimiento expreso; el envio valido queda en estado pendiente de revision administrativa.

#### Scenario: Envio exitoso
- **WHEN** un trabajador envia capturas procesables de anverso, reverso y selfie tras consentir
- **THEN** el sistema registra la verificacion en estado pendiente con sus imagenes y puntajes

#### Scenario: Captura ilegible
- **WHEN** una captura no permite detectar el documento o el rostro, o es ilegible por blur o brillo
- **THEN** el sistema pide repetir la captura y no crea una verificacion utilizable

#### Scenario: Sin consentimiento
- **WHEN** el trabajador intenta capturar sin aceptar el aviso de privacidad y consentimiento biometrico
- **THEN** el sistema no procesa imagenes ni registra la verificacion

### Requirement: Aprobacion por administrador
El sistema SHALL permitir al administrador aprobar o rechazar verificaciones viendo frente, reverso, selfie, campos extraidos y puntajes; ningun puntaje automatico aprueba o rechaza identidad por si solo.

#### Scenario: Aprobacion
- **WHEN** el administrador aprueba una verificacion pendiente
- **THEN** la verificacion pasa a verificada con responsable y fecha

#### Scenario: Rechazo
- **WHEN** el administrador rechaza una verificacion
- **THEN** la verificacion pasa a rechazada con motivo

#### Scenario: Puntaje bajo con decision administrativa
- **WHEN** un puntaje automatico es bajo pero la evidencia visual convence al administrador
- **THEN** el admin puede aprobar y el sistema registra su criterio y responsable

### Requirement: Datos sensibles no expuestos
El sistema SHALL no exponer numero de documento, CURP, clave de elector, CIC ni imagenes en respuestas generales ni logs; solo la revision administrativa y la persona titular acceden a su expediente.

#### Scenario: Numero de documento oculto
- **WHEN** se consulta una verificacion
- **THEN** la respuesta no incluye el numero completo del documento

#### Scenario: Campos extraidos ocultos fuera de revision
- **WHEN** un usuario distinto del titular y no administrador consulta verificaciones
- **THEN** no recibe imagenes ni campos sensibles extraidos

## ADDED Requirements

### Requirement: Extraccion y cruce de datos del documento
El sistema SHALL extraer del documento los campos impresos disponibles (como nombre, CURP, clave de elector, CIC/OCR y vigencia), intentar leer los codigos del reverso cuando el modelo lo permite y mostrar lo extraido junto a lo declarado para la revision.

#### Scenario: Campos extraidos legibles
- **WHEN** el procesamiento logra leer campos del anverso y datos del reverso
- **THEN** la revision administrativa muestra los valores extraidos y su origen sin exponerlos fuera de la revision

#### Scenario: Modelo sin QR legible
- **WHEN** el reverso no permite leer codigos utiles
- **THEN** el sistema continua con la extraccion impresa disponible y deja constancia de ello para el admin

#### Scenario: Dato extraido distinto al declarado
- **WHEN** un campo extraido no coincide con el nombre declarado en la cuenta
- **THEN** la revision marca la discrepancia para el admin, sin rechazar automaticamente

### Requirement: Prueba de vida y comparacion facial
El sistema SHALL registrar el resultado del reto de vida (parpadeo y giro) cuando la captura es en vivo, comparar la selfie con la foto del documento y exponer ambos puntajes al admin; la via con archivos subidos se marca sin-liveness.

#### Scenario: Selfie con reto completado
- **WHEN** la selfie se obtiene superando el reto de vida en vivo
- **THEN** la verificacion guarda el resultado y el puntaje de coincidencia facial

#### Scenario: Fallback sin liveness
- **WHEN** el trabajador sube archivos en lugar de capturar en vivo
- **THEN** la revision muestra la bandera sin-liveness para reforzar el criterio manual

### Requirement: Retencion limitada y borrado programado
El sistema SHALL eliminar imagenes del documento, selfie y embeddings a los 90 dias de la decision administrativa, conservando solo estado, fechas, revisor, puntajes y hashes de unicidad.

#### Scenario: Purga tras la decision
- **WHEN** vence el plazo desde la aprobacion o el rechazo
- **THEN** las imagenes y embeddings se eliminan y el expediente minimo permanece consultable

#### Scenario: Verificacion aun pendiente
- **WHEN** una verificacion no ha sido decidida
- **THEN** el borrado programado no la elimina mientras espera revision
