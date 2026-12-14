# Spec Delta

## ADDED Requirements

### Requirement: Rol visible en todo momento
La interfaz autenticada SHALL mostrar de forma permanente que tipo de usuario esta en sesion (Cliente, Trabajador o Administrador) en el header, en escritorio y en movil, sin abrir menus adicionales. Mientras el perfil este incompleto, la insignia SHALL indicar ese estado en lugar de un rol provisional.

#### Scenario: Sesion en escritorio
- **WHEN** un usuario autenticado usa el sistema en escritorio
- **THEN** el header muestra su rol junto al avatar de forma permanente

#### Scenario: Sesion en movil
- **WHEN** un usuario autenticado usa el sistema en un ancho movil
- **THEN** el header muestra su rol o su estado de perfil incompleto sin necesidad de abrir la navegacion inferior

#### Scenario: Perfil incompleto
- **WHEN** la sesion es nueva y aun no finaliza el onboarding
- **THEN** la insignia indica que el perfil esta incompleto en vez de afirmar un rol definitivo
