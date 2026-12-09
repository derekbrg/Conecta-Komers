# services Specification

## Purpose

Asignacion y ciclo de vida del servicio, incluyendo la regla de un solo servicio activo por trabajador.

## Requirements

### Requirement: Asignacion de servicio
El sistema SHALL crear un servicio asignado cuando el cliente confirma un trabajador para la solicitud.

#### Scenario: Asignacion exitosa
- **WHEN** el cliente asigna un trabajador a una solicitud
- **THEN** el servicio se crea en estado asignado y la solicitud pasa a asignada

### Requirement: Un servicio activo por trabajador
El sistema SHALL impedir que un trabajador tenga mas de un servicio activo a la vez.

#### Scenario: Segundo servicio activo rechazado
- **WHEN** se intenta asignar un segundo servicio activo al mismo trabajador
- **THEN** el sistema devuelve error 400

### Requirement: Estados del servicio
El sistema SHALL controlar el servicio con los estados asignado, completado y cancelado.

#### Scenario: Servicio completado
- **WHEN** el trabajador marca el servicio como completado
- **THEN** el servicio pasa a estado completado con fecha de cierre

#### Scenario: Servicio cancelado
- **WHEN** el cliente cancela un servicio asignado
- **THEN** el servicio pasa a estado cancelado y el trabajador queda libre

### Requirement: Consulta de servicios por rol
El sistema SHALL mostrar al cliente sus servicios y al trabajador los que tiene asignados.

#### Scenario: Listado por rol
- **WHEN** un usuario consulta sus servicios
- **THEN** el sistema devuelve solo los servicios que le corresponden
