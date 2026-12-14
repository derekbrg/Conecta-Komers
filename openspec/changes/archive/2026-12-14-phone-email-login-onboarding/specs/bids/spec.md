# Spec Delta

## ADDED Requirements

### Requirement: Postulacion requiere verificacion aprobada
El sistema SHALL permitir enviar una postulacion solo a trabajadores cuya verificacion de identidad este aprobada; ver solicitudes no exige verificacion.

#### Scenario: Trabajador sin verificar intenta postularse
- **WHEN** un trabajador sin verificacion aprobada envia una postulacion
- **THEN** el sistema la rechaza informando que debe completar su verificacion y no registra la postulacion

#### Scenario: Trabajador con documento en revision
- **WHEN** un trabajador tiene documentos enviados pero aun sin aprobar
- **THEN** el sistema sigue rechazando la postulacion informando que la verificacion esta en revision

#### Scenario: Trabajador verificado se postula
- **WHEN** un trabajador con verificacion aprobada envia su cotizacion a una solicitud disponible
- **THEN** el sistema registra la postulacion como hasta ahora
