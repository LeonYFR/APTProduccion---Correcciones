# APT - Version display and front changelog

Se agrego soporte para mostrar la version de la aplicacion y llevar una bitacora de cambios del front.

Archivos principales:

- `version.json`: version actual y ultimos cambios visibles en la app.
- `js/version.js`: carga `version.json` y muestra la version en Configuracion > Versiones.
- `FRONTEND_CHANGELOG.md`: historial manual de cambios del front.
- `scripts/bump-version.js`: sincroniza `version.json` con `FRONTEND_CHANGELOG.md` antes de cada commit cuando el hook está activo.
- `.githooks/pre-commit`: hook opcional para sincronizar `version.json` desde el changelog.

Control de cambios del front:

- Cada cambio visual o funcional del front debe registrarse en `FRONTEND_CHANGELOG.md`.
- Los ultimos cambios visibles dentro de la app tambien deben agregarse a `version.json`, en `changes`.
- El apartado Configuracion > Versiones lee `version.json` para mostrar la version actual y el historial reciente.

Como activar los hooks:

```bash
git config core.hooksPath .githooks
```

Notas:

- El hook requiere Node.js.
- En Windows sin Bash puedes ejecutar el incremento de version manualmente con `node scripts/bump-version.js`.
