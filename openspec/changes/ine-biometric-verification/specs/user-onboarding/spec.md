# Spec Delta

## MODIFIED Requirements

### Requirement: Documentos opcionales del trabajador en el onboarding
El sistema SHALL ofrecer al trabajador, como paso opcional del onboarding, capturar en vivo el anverso y reverso de su INE y una selfie con reto de vida —o subir los archivos como alternativa— sin exigirlo para entrar: puede omitirlo y explorar solicitudes, pero postularse requiere la verificacion aprobada.

#### Scenario: Omitir documentos y entrar
- **WHEN** un trabajador finaliza el onboarding sin enviar documentos
- **THEN** el sistema lo deja entrar a ver publicaciones y su completitud refleja los documentos pendientes

#### Scenario: Enviar documentos en el onboarding
- **WHEN** un trabajador envia tipo, numero y foto de su documento desde el onboarding
- **THEN** los documentos quedan registrados para revision administrativa sin bloquear su entrada

#### Scenario: Capturar documentos en el onboarding
- **WHEN** un trabajador completa anverso, reverso y selfie con reto desde el onboarding
- **THEN** los documentos quedan registrados para revision administrativa sin bloquear su entrada

#### Scenario: Repetir una captura ilegible
- **WHEN** una captura del onboarding no es procesable por nitidez, encuadre o brillo
- **THEN** el paso pide repetirla en el momento y no avanza con imagenes inutilizables
