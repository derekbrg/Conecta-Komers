# bids Specification

## Purpose

Postulaciones de trabajadores a solicitudes, con cotizacion, aceptacion y retiro.

## Requirements

### Requirement: Postulaciones multiples por solicitud
El sistema SHALL permitir que varios trabajadores se postulen a una misma solicitud.

#### Scenario: Multiples postulaciones
- **WHEN** varios trabajadores envian postulaciones a una solicitud abierta
- **THEN** el sistema registra todas como pendientes

### Requirement: Cotizacion y descripcion de la oferta
El sistema SHALL exigir precio y descripcion en cada postulacion.

#### Scenario: Postulacion valida
- **WHEN** un trabajador envia precio y descripcion
- **THEN** el sistema crea la postulacion en estado pendiente

#### Scenario: Postulacion duplicada
- **WHEN** un trabajador intenta postularse dos veces a la misma solicitud
- **THEN** el sistema devuelve error 400

### Requirement: Aceptacion de postulacion
El sistema SHALL permitir al cliente aceptar una postulacion pendiente, asignando el servicio y rechazando las demas.

#### Scenario: Aceptacion exitosa
- **WHEN** el cliente acepta una postulacion pendiente
- **THEN** el sistema crea el servicio asignado y marca las demas postulaciones como rechazadas

### Requirement: Bloqueo de postulacion con servicio activo
El sistema SHALL impedir que un trabajador con un servicio activo se postule a nuevas solicitudes.

#### Scenario: Trabajador ocupado
- **WHEN** un trabajador con servicio activo intenta postularse
- **THEN** el sistema devuelve error 400

### Requirement: Retiro de postulacion
El sistema SHALL permitir al trabajador retirar su postulacion mientras siga pendiente.

#### Scenario: Retiro exitoso
- **WHEN** el trabajador retira una postulacion pendiente
- **THEN** la postulacion pasa a estado retirada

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
