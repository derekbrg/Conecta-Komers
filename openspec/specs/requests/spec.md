# requests Specification

## Purpose

Publicacion, consulta, filtrado y cancelacion de solicitudes de servicio por parte de los clientes.

## Requirements

### Requirement: Creacion de solicitudes
El sistema SHALL permitir que un cliente cree una solicitud con categoria, descripcion, direccion y codigo postal, con presupuesto opcional.

#### Scenario: Creacion exitosa
- **WHEN** un cliente autenticado envia una solicitud con datos validos
- **THEN** el sistema la crea en estado pendiente

#### Scenario: Trabajador no puede crear solicitudes
- **WHEN** un trabajador intenta crear una solicitud
- **THEN** el sistema devuelve error 403

### Requirement: Filtrado por categoria y codigo postal
El sistema SHALL permitir filtrar solicitudes por categoria, codigo postal y estado.

#### Scenario: Filtro por codigo postal
- **WHEN** un usuario consulta solicitudes con un codigo postal especifico
- **THEN** el sistema devuelve solo las que coinciden con ese codigo postal

#### Scenario: Filtro por categoria
- **WHEN** un usuario consulta solicitudes con una categoria especifica
- **THEN** el sistema devuelve solo las de esa categoria

### Requirement: Estados de la solicitud
El sistema SHALL controlar el ciclo de vida de la solicitud con los estados pendiente, activa, asignada y cancelada.

#### Scenario: Transicion a asignada
- **WHEN** se acepta una postulacion de la solicitud
- **THEN** la solicitud pasa a estado asignada

### Requirement: Cancelacion con limite de tasa
El sistema SHALL permitir al cliente cancelar solicitudes pendientes o activas aplicando un limite de cancelaciones por hora.

#### Scenario: Cancelacion exitosa
- **WHEN** un cliente cancela una solicitud pendiente dentro del limite
- **THEN** la solicitud pasa a estado cancelada

#### Scenario: Limite alcanzado
- **WHEN** un cliente supera el numero maximo de cancelaciones por hora
- **THEN** el sistema devuelve error 429
