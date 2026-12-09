# SCP-HEADER.md - Conecta Komers
Formato estándar de comentarios SCP para archivos del proyecto.

## Uso recomendado

Estos comentarios SCP deben insertarse al principio de archivos críticos de configuración para documentar:
- Qué hace el archivo
- Flujo de datos relevante
- Restricciones de seguridad
- Estado de versionado

### Ejemplo en .gitignore (aunque lo ideal es usarlo en archivos .env, configs, scripts):

```
# ╔════════════════════════════════════════════════════════════════════════╗
# ║  SCP · CONFIGURACIÓN LOCAL                                               ║
# ║  .env ──► backend/src/app.py ──► runtime                                 ║
# ║  No versionar · No compartir · Sin secretos en logs ni documentación     ║
# ╚═════════════════════════════════════════════════════════════════════════╝
```

### Ejemplo en archivos .env (nunca commitear, solo desarrollo local):

```
# ╔═════════════════════════════════════════════════════════════════════════╗
# ║  SCP · ENVIRONMENT CONFIGURATION                                         ║
# ║  Variables críticas para runtime Django/DRF                              ║
# ║  - Nunca commitear este archivo                                          ║
# ║  - Usar variables de entorno del sistema en producción                   ║
# ║  - Desarrollador: no compartir nunca vía email/git                       ║
# ╚═════════════════════════════════════════════════════════════════════════╝

# DEBUG=True
# ALLOWED_HOSTS=localhost,127.0.0.1
# DATABASE_URL=postgres://user:pass@localhost:5432/conn_komers_dev
```

### Ejemplo en scripts de setup:

```
# ╔═════════════════════════════════════════════════════════════════════════╗
# ║  SCP · PROYECTO CONECTA KOMERS                                         ║
# ║  setup.py ──► .venv ──► OpenCode ──► desarrollo                         ║
# ║  No ejecutar en producción sin supervisión                              ║
# ╚═════════════════════════════════════════════════════════════════════════╝

python -m venv .venv
 .venv\Scripts\activate
pip install -r requirements.txt
```

## Convenciones

- **Siempre** usar bloque de comentarios de una sola línea `# ` (hash + espacio)
- **Los caracteres Unicode** (╔ ║ ═ ╚ ╝) deben respetarse tal cual
- **El contenido entre ║** debe ser texto corto, máximo 1 línea visible
- **Posición**: Siempre al inicio del archivo, antes de cualquier otra contenido
- **Idioma**: Los comentarios técnicos en inglés, explicaciones breves pueden ser español

## Lista de archivos donde aplicarlo

Estos son los archivos recomendados para incluir el header SCP:

| Archivo | Cuándo usarlo |
|---------|---------------|
| `.env` | Siempre que haya secrets (nunca commitear) |
| `.gitignore` | Opcional - solo si hay explicaciones especiales |
| scripts de setup (`setup.py`, scripts/) | Cuando se comparten entre desarrolladores |
| `docker-compose.yml` | Si usan contenedores |
| `conecta_komers/settings.py` | En entornos no producción |
| Cualquier archivo `*.py` con configuración sensible |

## Personalización

Puedes cambiar el texto del medio (`║`) según el archivo específico, pero mantén la estructura superior e inferior (╔ e ╝) idéntica para todos los archivos del proyecto. Esto crea reconocimiento visual inmediato.

### Ejemplo variado para .env.production:

```
# ╔════════════════════════════════════════════════════════════════════════╗
# ║  SCP · PRODUCCIÓN - NO MODIFICAR DIRECTAMENTE                        ║
# ║  Usar `python manage.py env:load` para cargar                           ║
# ║  - Secrets gestionados por Azure Key Vault / AWS Secrets Manager         ║
# ╚═════════════════════════════════════════════════════════════════════════╝
```

## Verificación rápida

Antes commitear cualquier archivo que tenga este header:
- [ ] Los caracteres Unicode se ven bien en tu terminal (monospace font recomendado)
- [ ] El header no rompe la lectura del archivo
- [ ] El contenido sensible NO está escrito después del header en texto plano
- [ ] El header está en la línea 1 del archivo

¿Te gustaría que integrare este SCP-HEADER.md en la estructura actual o prefieres tenerlo como referencia separada para copiar-pegar en los archivos correspondientes?