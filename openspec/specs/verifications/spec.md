# verifications Specification

## Purpose

Verificacion manual de identidad de trabajadores mediante INE, RFC y foto, aprobada por un administrador.

## Requirements

### Requirement: Envio de documentos de verificacion
El sistema SHALL permitir al trabajador enviar documento INE o RFC, numero y foto, quedando en estado pendiente.

#### Scenario: Envio exitoso
- **WHEN** un trabajador envia su verificacion
- **THEN** el sistema la registra en estado pendiente

### Requirement: Aprobacion por administrador
El sistema SHALL permitir al administrador aprobar o rechazar verificaciones.

#### Scenario: Aprobacion
- **WHEN** el administrador aprueba una verificacion pendiente
- **THEN** la verificacion pasa a verificada con responsable y fecha

#### Scenario: Rechazo
- **WHEN** el administrador rechaza una verificacion
- **THEN** la verificacion pasa a rechazada con motivo

### Requirement: Documentos obligatorios
El sistema SHALL requerir tipo de documento y numero para registrar la verificacion.

#### Scenario: Documento incompleto
- **WHEN** se envia una verificacion sin tipo o numero de documento
- **THEN** el sistema devuelve error 400

### Requirement: Datos sensibles no expuestos
El sistema SHALL no exponer el numero de documento en las respuestas de la API.

#### Scenario: Numero de documento oculto
- **WHEN** se consulta una verificacion
- **THEN** la respuesta no incluye el numero completo del documento
