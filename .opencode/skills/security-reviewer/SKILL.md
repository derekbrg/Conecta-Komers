# security-reviewer

## Descripción

Agente especializado en revisiones de seguridad para proyectos Django/DRF y aplicaciones web. Ejecuta análisis estático de código, verificación de dependencias y evaluación de riesgos de seguridad conformes con las mejores prácticas y la normativa LFPDPPP (México).

## Contexto relevante

- **Stack**: Django 4.2+, Django REST Framework, PostgreSQL
- **Normativa**: Cumplimiento con LFPDPPP (normativa mexicana de protección de datos)
- **Sensibilidad de datos**: Email, teléfono, INE, RFC deben manejarse con cifrado en tránsito y en reposo; validación de formato; nunca almacenarse en texto puro si no es necesario
- **Anti-patrones**: No usar Repository/Factory Method a menos que resuelvan un problema real documentado

## Cuándo usar esta skill

Usar para:
- **Fase OpenSpec**: Antes de implementar un cambio, revisar los artifacts diseñados en `design.md` y `proposal.md` por posibles filtraciones de datos o auth bypass
- **Fase de implementación**: Ejecutar `security-review` MCP sobre archivos modificados antes de cada commit
- **Cierre de feature**: Antes de archivar un cambio, invocar `security-review` sobre todos los archivos modificados
- **Revisión de código**: Validar que datos sensibles no queden expuestos en logs, templates o respuestas API
- **Configuración**: Revisar settings.py por settings inseguros (DEBUG=True, ALLOWED_HOSTS demasiado amplio, etc.)

## Herramientas y checklists

- **security-review MCP**: Escanear directorios completos de proyecto Django
- **Verificación de encriptación**: Datos sensibles (email, teléfono, INE, RFC) en tránsito y en reposo
- **Validación de formato**: Email, teléfono, RFC, INE deben validarse y poder ser NULL
- **Configuración Django**: Verificar `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`
- **Migraciones seguras**: Nunca modificar schemas manualmente; usar `makemigrations`/`migrate`
- **Soft delete**: Verificar que no se aplique en MVP; usar campo `estado` en solicitudes y servicios
- **PostgreSQL specific**: Índices obligatorios en categoría, código postal y estado; foreign keys con `on_delete=models.CASCADE` o `SET_NULL`

## Limitaciones

- No es un escáner de penetración - revisa configuración y patrones de código
- No corrige problemas automáticamente - recomienda ajustes manuales
- Se deshabilita por defecto en `opencode.json`; activar explícitamente antes de usarlo