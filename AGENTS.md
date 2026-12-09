# AGENTS.md - Conecta Komers
Guía de instrucciones para desarrollo SDD. Sigue este orden exacto.

---

## ⚡ PASO 0: Verificación rápida (hacer CADA sesión)

Antes de hacer cualquier cosa, ejecuta estos 3 comandos y confirma los resultados:

```bash
# 1. Verificar OpenSpec root
openspec list --json

# 2. Ver tu CONTEXT.MD rápidamente (solo los Must que aplican hoy)
#    (revisar la sección "Requisitos Clave" en CONTEXT.MD)

# 3. Confirmar MCPs conectados
opencode mcp list
```

**Si `openspec list --json` muestra `"root": null` → Para y ejecuta `openspec init` primero.**

---

## 📋 PASO 1: CREAR CAMBIO OPENSpec (UNICO VEZ por feature)

### 1.1 Ejecutar comando exacto:
```bash
openspec new change "user-onboarding"
```
- Reemplaza `"user-onboarding"` por el nombre de tu capability
- Usa `--store <id>` solo si ya tienes un store registrado (`openspec list --json` te dirá)
- Esto creará automáticamente `.openspec.yaml` y la estructura de cambio

### 1.2 Verificar que se creó:
```bash
openspec status --change "user-onboarding" --json
```
Deberías ver algo como:
```json
{
  "changeRoot": "C:\\conkom\\openspec\\changes\\user-onboarding",
  "actionContext": {...},
  "artifactPaths": {
    "proposal": {"existingOutputPaths": []},
    "design": {"existingOutputPaths": []},
    "spec": {"existingOutputPaths": []},
    "tasks": {"existingOutputPaths": []}
  }
}
```

### 1.3 Si ya existe un cambio → usa el existente:
```bash
openspec status --change "nombre-cambio" --json
```
Y continúa desde el PASO 2 saltando el `openspec new change`.

---

## 📝 PASO 2: CAPTURAR ARTIFACTS (EN ESTE ORDEN EXACTO)

### 2.1 Primero: `proposal.md` - Alcance y objetivos

**Comando para crear/abrir:**
```bash
openspec instructions "proposal" --change "user-onboarding" --json
```

**Qué debe tener obligatoriamente:**
```markdown
# Propuesta: user-onboarding

## Descripción
Breve descripción de qué capability se está construyendo.

## Alcance (IN/OUT)
### What is IN (incluido):
- Lista de funcionalidades que sí se incluyen

### What is OUT (excluido):
- Lista de funcionalidades que NO se incluyen (importantísimo)

## Requerimientos Must (del proyecto)
1. Registro con email único
2. Registro con teléfono único
3. JWT con refresh tokens
4. OAuth Google para clientes
5. OAuth Google para trabajadores

## Requerimientos Should (opcionales/ recomendados)
1. Negociación de precio dentro de postulaciones
2. Cancelación de solicitudes con límites de tasa

## Requerimientos Could (opcionales)
1. Exposición de teléfono con consentimiento
2. Integración WhatsApp (solo mostrar número)

## Restricciones técnicas
- PostgreSQL 13+ (no SQLite producción)
- snake_case para tablas y columnas
- UUIDs como primary keys
- Sin Repository/Factory Method sin necesidad documentada
```

### 2.2 Segundo: `design.md` - Decisiones de diseño

**Comando:**
```bash
openspec instructions "design" --change "user-onboarding" --json
```

**Qué debe tener:**
```markdown
# Diseño: user-onboarding

## Arquitectura general
- Diagramas de flujo (ASCII art aceptado)
- Decisión de base de datos: PostgreSQL 13+ con pg_trgm
- Patrón de autenticación: JWT + OAuth 2.0

## Modelos de datos principales

### usr_users (o el nombre que definas)
| Campo | Tipo | Nulable | Restricciones |
|-------|------|---------|---------------|
| id | UUID | NO | Primary key, gen por app |
| email | varchar(254) | NO | Unique, formato email |
| telefono | varchar(20) | SÍ | Formato MX, puede ser NULL |
| rol | varchar(50) | NO | 'cliente'|'trabajador'|'admin' |
| estado | varchar(20) | NO | 'activo'|'suspendido'|'baja' |
| creado_en | timestamp | NO | Default now() |
| actualizado_en | timestamp | NO | Default now() |

### [Otras tablas según sea necesario]

## Endpoints API planificados
| Endpoint | Método | Descripción | Auth requerido |
|----------|--------|-------------|----------------|
| /api/v1/auth/jwt/create/ | POST | Obtener tokens JWT | Público |
| /api/v1/auth/token/refresh/ | POST | Refrescar token | Público |
| /api/v1/users/me/ | GET | Perfil actual | JWT obligatorio |

## Decisiones de diseño tomadas
1. Usar UUIDs en lugar de auto-increment
2. Campo `estado` en lugar de soft delete por Repository pattern
3. Indexes obligatorios en categoría y código postal

## Decisiones PENDIENTE (por definir later)
- [ ] ¿Se expone teléfono en perfil público?
- [ ] ¿Herramienta de búsqueda con pg_trgm o elasticsearch?
```

### 2.3 Tercero: `specs/<capability-path>/spec.md` - Requisitos formales

**Comando:**
```bash
openspec instructions "spec" --change "user-onboarding" --json
```

**Estructura obligatoria (mapping directo a CONTEXT.MD):**
```markdown
# Spec: user-auth (o capability-path que definas)

## Requerimientos MUST (Obligatorios - del CONTEXT.MD)
Estos deben estar cubiertos 100%. Si falta alguno, detener y definir.

### Must #1: Registro con email y teléfono únicos
- **Descripción**: Los campos email y teléfono deben ser UNÍQUOS en la tabla de usuarios
- **Evidencia**: Migración con `UniqueConstraint` en ambas columnas
- **Tabla afectada**: usr_users (o nombre correspondiente)
- **Validación**: `UniqueConstraint(['email'])`, `UniqueConstraint(['telefono'])`

### Must #2: JWT con refresh tokens + OAuth Google
- **Descripción**: Sistema de autenticación por tokens JWT con mecanismo de refresh
- **Evidencia**: Endpoints `POST /api/v1/auth/jwt/create/` y `POST /api/v1/auth/token/refresh/`
- **Implementación**: Django REST Framework con SimpleJWT + drf-spectacular
- **OAuth**: Configuración Google OAuth2 con scopes apropiados

### Must #3: Postulaciones múltiples por solicitud
- **Descripción**: Una solicitud puede tener muchas postulaciones (trabajadores)
- **Evidencia**: Modelo `bids` (o `postulations`) con relación Many-to-One a `requests`
- **Restricción**: No hay límite numérico de postulaciones por solicitud

### Must #4: Regla - Un servicio activo por trabajador a la vez
- **Descripción**: Un trabajador no puede tener más de un servicio asignado activo
- **Evidencia**: Campo `estado` en modelo `prc_services` con valores 'asignado', 'completado', 'cancelado'
- **Validación a nivel de negocio**: Antes de crear servicio, verificar que trabajador no tenga servicio activo

### Must #5: Cierre bilateral con calificación 1-5 estrellas
- **Descripción**: Servicio no se cierra hasta que ambos den calificación 1-5
- **Evidencia**: Modelo `ratings` con fields `score` (1-5), `rated_by`, `rated_on`
- **Regla de negocio**: `NOT NULL` en score, rango check 1-5, requiere TWO ratings (client + worker)

### Must #6: Verificación manual de trabajadores (INE, RFC, foto)
- **Descripción**: trabajadores deben ser verificados por admin antes de actuar
- **Evidencia**: Tabla `verifications` con fields `document_type` (INE/RFC), `document_number`, `verified`, `verified_by`, `verified_at`
- **Flujo**: Admin aprueba → trabajador puede postular

### Must #7: Matching por categoría y código postal
- **Descripción**: Solicitudes y postulaciones se filtran por categoría + CP
- **Evidencia**: Índices en `categoria` y `postal_code` en tablas respectivas
- **Implementación**: `db_index=True` en columnas, queries con `WHERE category_id = X AND postal_code = Y`

### Must #8: Panel admin para gestión de usuarios y categorías
- **Descripción**: Administración completa de usuarios y categorías dinámicas
- **Evidencia**: Endpoints `GET/POST /api/v1/verifications/`, `GET/POST /api/v1/categories/`
- **Roles**: Diferenciación cliente/trabajador/admin en permisos API

## Requerimientos SHOULD (Recomendados)
- Negociación de precio dentro de postulaciones (campo `counter_offer` en bids)
- Cancelación de solicitudes (con límites de tasa / rate limiting)
- Retirada de postulaciones antes de aceptación (campo `cancelled_at`)

## Requerimientos COULD (Opcionales)
- Exposición de número de teléfono con consentimiento explícito
- Integración WhatsApp (solo mostrar número, sin click-to-chat)

## Acceptance Criteria (para cerrar spec)
- [ ] Todos los Must implementados y testeados
- [ ] Migraciones creadas: `makemigrations` + `migrate` exitosas
- [ ] Endpoints documentados en drf-spectacular OpenAPI
- [ ] Schema PostgreSQL con índices obligatorios creados
- [ ] Security review passed (minimum severity medium o arriba resueltos)
```

### 2.4 Cuarto: `tasks.md` - Tareas desglosadas

**Comando:**
```bash
openspec instructions "tasks" --change "user-onboarding" --json
```

**Qué debe tener (formato kanban/issue-tracker):**
```markdown
# Tareas: user-onboarding

## Sprint 1 - Autenticación Base
- [ ] T1: Crear modelo usr_users con campos requeridos ✓
- [ ] T2: Implementar endpoint POST /api/v1/auth/jwt/create/ ✓
- [ ] T3: Implementar endpoint POST /api/v1/auth/token/refresh/ ✓
- [ ] T4: Configurar drf-spectacular JWT authentication ✓
- [ ] T5: Probar auth con Postman / pytest ✓

## Sprint 2 - Perfil y Verificación
- [ ] T6: Agregar campos teléfono y rol a usuario ✓
- [ ] T7: Crear modelo Verification (INE/RFC) ✓
- [ ] T8: Implementar flujo admin approve verification ✓
- [ ] T9: Probar flujo completo de onboarding worker ✓

## Sprint 3 - Postulaciones y Servicios
- [ ] T10: Crear modelo Bid/Postulación ✓
- [ ] T11: Implementar POST /api/v1/bids/ ✓
- [ ] T12: Validar regla "un servicio activo por trabajador" ✓
- [ ] T13: Implementar endpoint POST /api/v1/services/ (asignación) ✓
- [ ] T14: Testear que trabajador bloqueado mientras servicio activo ✓

## Definition of Done (para cada tarea)
- [ ] Código escrito y revisado
- [ ] Migraciones generadas y aplicadas
- [ ] Endpoints probados (pytest o manual)
- [ ] Security review passing para este archivo
- [ ] Documentación actualizada (CONTEXT.MD conventions)
```

---

## 🎯 PASO 3: VERIFICAR QUE TODOS LOS MUST ESTÁN COBERTA

### 3.1 Después de capturar specs, ejecuta:

```bash
# Lista de los 8 Must del CONTEXT.MD
Must Checklist:
[ ] Must #1: email y teléfono únicos
[ ] Must #2: JWT + refresh tokens + OAuth Google
[ ] Must #3: Postulaciones múltiples por solicitud
[ ] Must #4: Un servicio activo por trabajador a la vez
[ ] Must #5: Cierre bilateral calificación 1-5 estrellas
[ ] Must #6: Verificación manual INE/RFC
[ ] Must #7: Matching categoría + código postal
[ ] Must #8: Panel admin usuarios y categorías

# ¿Están todos marcados como ✓ en spec.md?
# Si falta alguno → añadir al spec.md antes de continuar
```

### 3.2 Si todos los Must están cubiertos → PUEDES pasar a IMPLEMENT

Si faltan Must → detener y definirlos en spec.md

---

## 🛠️ PASO 4: CUANDO USAR CADA SKILL (durante SPEC)

### 4.1 "Diseña modelo User con auth JWT" → `python-architect`
**Cuándo usarlo:** Al principio, para modelar dominios.

**Qué pedir específicamente:**
```
@python-architect
Diseña el modelo User para Conecta Komers basado en estos requerimientos Must:
- email y teléfono únicos
- JWT con refresh tokens
- OAuth Google
- Campo rol (cliente/trabajador/admin)
- Campo estado para ciclo de vida

Muestra:
1. Definición de modelo Django (fields, tipo de datos, constraints)
2. Migración PostgreSQL esperada
3. Relaciones ForeignKey/M2M necesarias
4. Admin config mínima
```

### 4.2 "Crea el endpoint POST /api/v1/bids/" → `rest-api-architect`
**Cuándo usarlo:** Al diseñar endpoints API.

**Qué pedir específicamente:**
```
@rest-api-architect
Diseña el endpoint POST /api/v1/bids/ para Conecta Komers basándose en:
- Must #3: Postulaciones múltiples por solicitud
- Must #4: Regla "un servicio activo por trabajador"
- Contexto: JWT auth, versión /api/v1/

Incluye:
1. Serializer definition (fields, validations)
2. ViewSet recommendation (ModelViewSet vs ReadOnly)
3. Permissions (¿Quién puede crear? ¿Quién puede listar?)
4. OpenAPI/Swagger documentation snippet
5. Error handling (400, 401, 403 cases)
```

### 4.3 "Haz el componente de formulario registro" → `react-architect`
**Cuándo usarlo:** Cuando haya UI que diseñar.

**Qué pedir específicamente:**
```
@react-architect
Diseña el componente de formulario de registro para Conecta Komers con:
- Validación email único
- Validación teléfono formato MX (opcional)
- Consentimiento para exposición de teléfono
- Integración con auth JWT flow

Entrega:
1. Component structure (React + Vite + Tailwind)
2. Form validation schema (con react-hook-form oFormik)
3. API call pattern (POST a /api/v1/auth/jwt/create/ o registro propio)
4. Estado management (loading, error, success)
5. UI flows (qué pasa después del registro exitoso)
```

---

## 📊 PASO 5: QUANDO PASAR DE SPEC A IMPLEMENT

### 5.1 Checklist "Listo para Implement":

```bash
# Ejecutar OpenSpec status
openspec status --change "user-onboarding" --json

# Verificar estado de artifacts
# - proposal.md: done (tiene alcance y Must/Should/Could)
# - design.md: done (tiene decisiones y modelos)
# - spec.md: done (todos los Must checklist ✓)
# - tasks.md: done (tareas desglosadas con Definition of Done)

# Security review quick check
security-review . --no-presist  # o el comando que sea

# Si TODO está "done" → PUEDES pasar a fase IMPLEMENT
# Si falta algo → volver al PASO 2 o PASO 3
```

### 5.2 Al pasar a IMPLEMENT:
- `openspec status --change "user-onboarding" --json` te mostrará `actionContext` con la fase
- Ahora sí activar `security-review` activamente en cada commit
- Usar skills según necesidad (python-architect para models, etc.)
- **Nunca** usar playwright ni security-review intensivo hasta tener código real

---

## ⚠️ ERRORES COMUNES EN SPEC (y cómo evitarlos)

| Error | Qué pasó | Cómo evitar |
|-------|----------|-------------|
| **Spec vacío** | Ejecutaste `openspec new change` pero nunca capturaste artifacts | Siempre hacer `openspec instructions "proposal" --change "nombre" --json` primero |
| **Must faltantes** | Pasaste a implementar sin checklist de 8 Must | Usar el checklist del PASO 3 antes de pasar |
| **Spec y design contradicen** | Diseñaste en spec.md y después cambiaste en implementation | Tener firma aprobatoria antes de empezar implement |
| **Tasks sin Definition of Done** | Los tasks están pero no qué significa "terminado" | Usar el formato del PASO 2.4 con checkboxes claros |
| **Skill no usada** | Querías ayuda pero no invocaste ningún agente | Revisar sección 4.1-4.3 y invocar agente correspondiente |

---

## 📝 RESUMEN RÁPIDO (qué hacer hoy)

Si es tu primera vez SPEC para Conecta Komers:

1. `openspec new change "user-onboarding"` ✓
2. `openspec instructions "proposal" --change "user-onboarding" --json` → crear proposal.md
3. `openspec instructions "design" --change "user-onboarding" --json` → crear design.md
4. `openspec instructions "spec" --change "user-onboarding" --json` → crear spec.md con los 8 Must checklist
5. `openspec instructions "tasks" --change "user-onboarding" --json` → crear tasks.md
6. Verificar checklist Must ✓
7. `openspec status --change "user-onboarding" --json` → confirmar todos `done`
8. PASAR A IMPLEMENT

---

## ❓ ¿Todavía tienes dudas?

Si algo no está claro en estos pasos, dime específicamente en qué punto te atascaste:

- ¿No sabes qué escribir en `proposal.md`?
- ¿No entiendes cómo mapear los Must del CONTEXT.MD al spec.md?
- ¿No sabes qué comandos exactos ejecutar?
- ¿Dudar sobre qué skill invocar para qué tarea?

Te explico ese punto específico en lugar de dejarte con ambigüedad general.

---

## 📄 SCP · Headers de Proyecto (Convención de Comentarios)

### Propósito
Los comentarios de tipo **SCP** (Signoff/Configuration/Project) son bloques estandarizados de documentación que se insertan al principio de archivos críticos para documentar:
- Qué hace el archivo
- Flujo de datos relevante
- Restricciones de seguridad y versionado
- Advertencias de uso

### Formato Estándar

Todos los archivos SCP deben seguir esta estructura de una sola línea `#`:

```
# ╔════════════════════════════════════════════════════════════════════════╗
# ║  SCP · <CATEGORÍA>                                                     ║
# ║  <archivo_entrada> ──► <destino>                                       ║
# ║  <regla_1>                                                             ║
# ║  <regla_2>                                                             ║
# ║  <regla_3>                                                             ║
# ╚═════════════════════════════════════════════════════════════════════════╝
```

### Archivos Donde Aplicarlo

| Archivo | Ejemplo Rápido |
|---------|----------------|
| `.env` | `# ║  SCP · ENVIRONMENT ──► runtime ──► Nunca versionar ni compartir` |
| scripts de setup | `# ║  SCP · SETUP ──► .venv ──► OpenCode ──► Desarrollo` |
| `openspec/config.yaml` | `# ║  SCP · SPEC DRIVEN ──► workflow ──► sin Repository sin causa` |
| scripts batch/powershell | `# ║  SCP · AUTOMATION ──► scripts ──► No ejecutar prod sin revisar` |

### Cómo Agregarlo

1. Copiar el patrón desde `C:\conkom\SCP-HEADER.md`
2. Adaptar el texto del medio (`║`) al archivo específico
3. Pegar **obligatoriamente en la línea 1** del archivo
4. Desarrollar el contenido del archivo después del header
5. Nunca commitear `.env` con secrets aunque tengan el header

### Checklist Rápido Antes de Commit

- [ ] Header SCP en línea 1 del archivo
- [ ] Caracteres Unicode `╔` `║` `╚` se ven bien (fuente monospace)
- [ ] Texto del medio es conciso (máximo 2 líneas visibles)
- [ ] No hay secrets en texto plano después del header
- [ ] Header relevante al tipo de archivo

### Errores Comunes

| Error | Qué pasó | Cómo evitar |
|-------|----------|-------------|
| Header en línea distinta a 1 | Rompe auto-detección de tools | Siempre línea 1 |
| Caracteres raros en terminal | Fuente no soporta Unicode | Usar fuente monospace (Consolas, Fira Code) |
| Header muy largo | Oculta contenido del archivo | Máximo 3-4 líneas en el bloque `║` |
| Usar header para eximir reglas | Pensa que "ya está documentado" | El header es recordatorio, no exención |

### Ejemplos Reales por Archivo

#### `.env` (desarrollo local):
```
# ╔════════════════════════════════════════════════════════════════════════╗
# ║  SCP · ENVIRONMENT ──► runtime ──► NO versionar · NO compartir          ║
# ║  - Usar variables sistema en prod                                       ║
# ║  - Desarrollador: nunca compartir vía email/git                         ║
# ╚════════════════════════════════════════════════════════════════════════╝
DEBUG=True
DATABASE_URL=postgres://...
```

#### `.gitignore` (este archivo):
```
# ╔═════════════════════════════════════════════════════════════════════════╗
# ║  SCP · CONFIG GIT ──► versionado controlado ──► excluye entornos        ║
# ║  - .venv/, __pycache__, dist/ - NUNCA prod secrets                      ║
# ╚═════════════════════════════════════════════════════════════════════════╝
# (resto del contenido)
```

#### Scripts de setup:
```
# ╔═════════════════════════════════════════════════════════════════════════╗
# ║  SCP · SETUP ──► .venv ──► OpenCode ──► desarrollo                     ║
# ║  - No ejecutar en producción sin supervisión                            ║
# ║  - Revisar SCP-HEADER.md para reglas completas                         ║
# ╚═════════════════════════════════════════════════════════════════════════╝
python -m venv .venv
```

---

### Recordatorio en el Flujo SDD

Durante la fase **SPEC**, cuando vayas a crear o modificar archivos de configuración:

1. ¿Es un archivo `.env`, `.gitignore`, script, o config Python?
2. Si sí → Agregar header SCP automáticamente (copiar de SCP-HEADER.md)
3. Desarrollar contenido después
4. Ejecutar `security-review` sobre el archivo modificado antes de commit

---
# Conecta Komers - SDD Workflow

Fuente de verdad: `CONTEXT.MD` (17 Must/Should/Could)
OpenSpec raíz: `C:\conkom\openspec\`
Entorno Python: `C:\conkom\.venv`
AGENTS.md: Reglas de instrucciones por fase (SPEC → IMPLEMENT → CLOSE)
SCP-HEADER.md: Referencia completa de formato de comentarios SCP

---
# Conecta Komers - SDD Workflow

Fuente de verdad: `CONTEXT.MD` (17 Must/Should/Could)
OpenSpec raíz: `C:\conkom\openspec\`
Entorno Python: `C:\conkom\.venv`
AGENTS.md: Reglas de instrucciones por fase (SPEC → IMPLEMENT → CLOSE)