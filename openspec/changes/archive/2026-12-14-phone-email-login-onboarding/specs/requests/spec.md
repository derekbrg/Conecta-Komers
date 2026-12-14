# Spec Delta

## ADDED Requirements

### Requirement: Visibilidad de solicitudes segun rol y participacion
El sistema SHALL mostrar a cada usuario solo las solicitudes que su rol y participacion permiten: el cliente ve las propias en cualquier estado; el trabajador ve las publicaciones de clientes disponibles para postularse y aquellas en las que participo con postulacion o servicio asignado en cualquier estado; el administrador ve todas.

#### Scenario: Cliente ve solo sus solicitudes
- **WHEN** un cliente consulta el listado y el detalle de solicitudes
- **THEN** solo aparecen las solicitudes creadas por el y puede abrir cualquiera de ellas

#### Scenario: Trabajador ve publicaciones ajenas disponibles
- **WHEN** un trabajador con perfil completado consulta el listado
- **THEN** aparecen las solicitudes de clientes pendientes o activas a las que aun puede postularse

#### Scenario: Trabajador conserva su solicitud asignada
- **WHEN** a un trabajador se le asigna una solicitud y esta cambia de estado
- **THEN** el trabajador sigue viendo la solicitud y su detalle para seguimiento del servicio

#### Scenario: Trabajador ajeno a una solicitud cerrada
- **WHEN** un trabajador sin participacion intenta abrir una solicitud ya asignada a otra persona
- **THEN** el sistema no se la muestra como disponible ni le permite operar sobre ella
