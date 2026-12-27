# Publicar

Cómo llega un cambio a la documentación y a las apps.

## Dos cosas distintas

| Qué | Cuándo se actualiza |
|---|---|
| La web de documentación | Con cada push a `main`, sola |
| Las apps | Cuando se publica una versión y la app la instala |

Por eso la web puede explicar algo que las apps aún no tienen. Lo pendiente de publicar está en el [Changelog](../CHANGELOG.md), bajo
`## Sin publicar`.

## Archivos que se generan

Las apps instalan desde GitHub, sin compilar nada. Por eso estos archivos se suben al repositorio:

| Archivo | Sale de | Comando |
|---|---|---|
| `src/styles/theme.css` | `tokens/` | `npm run build:tokens` |
| `lib/` | `src/components/` y `src/copy/` | `npm run build:components` |
| `mcp/server.js` y `check/cli.js` | `src/mcp/` y `src/check/` | `npm run build:mcp` |

No se editan a mano y van en el mismo commit que su origen. Un test falla si no coinciden.

## Sacar una versión

Se hace con `/release` en Claude Code, que propone el número y el texto y espera tu aprobación. Sus pasos, y cómo se elige el número,
están en la [skill `release`](../.claude/skills/release/SKILL.md): también sirven para hacerlo a mano.

Después, avisa a las apps de [Adopción](adopcion.md) si tienen que cambiar algo.

## Si una versión sale con un error

1. **No muevas ni borres el tag.** Las apps que ya lo instalaron se quedarían con un contenido distinto del que indica su versión.
2. Corrige el error en `main`, o deshaz el cambio con `git revert`.
3. Publica una versión nueva con el arreglo.
4. Añade un aviso en las notas del GitHub Release con error: qué falla y qué versión lo corrige.
5. Avisa a las apps. Mientras tanto, pueden volver a instalar el tag anterior.
