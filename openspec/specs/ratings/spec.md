# ratings Specification

## Purpose

Calificaciones bilaterales de 1 a 5 estrellas entre cliente y trabajador al cerrar un servicio.

## Requirements

### Requirement: Calificacion bilateral de 1 a 5 estrellas
El sistema SHALL permitir que cliente y trabajador se califiquen mutuamente con un puntaje de 1 a 5 al completar un servicio.

#### Scenario: Calificacion mutua
- **WHEN** cliente y trabajador califican un servicio completado
- **THEN** el sistema registra ambas calificaciones

### Requirement: Solo participantes pueden calificar
El sistema SHALL permitir calificar unicamente a los participantes del servicio.

#### Scenario: Usuario ajeno
- **WHEN** un usuario que no participa en el servicio intenta calificar
- **THEN** el sistema devuelve error 400

### Requirement: Una calificacion por participante
El sistema SHALL impedir que un participante califique dos veces el mismo servicio.

#### Scenario: Calificacion duplicada
- **WHEN** un participante intenta calificar de nuevo el mismo servicio
- **THEN** el sistema devuelve error 400

### Requirement: Puntaje dentro de rango
El sistema SHALL validar que el puntaje este entre 1 y 5.

#### Scenario: Puntaje invalido
- **WHEN** se envia un puntaje menor a 1 o mayor a 5
- **THEN** el sistema devuelve error 400

### Requirement: Servicio completado requerido
El sistema SHALL permitir calificar solo servicios en estado completado.

#### Scenario: Servicio no completado
- **WHEN** se intenta calificar un servicio que no esta completado
- **THEN** el sistema devuelve error 400
