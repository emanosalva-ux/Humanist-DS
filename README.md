# Humanist

Sistema de diseño para apps web. Fuente de verdad de los tokens: los JSON de `tokens/`, de los que
Style Dictionary genera `src/styles/theme.css` (Tailwind v4, CSS-first).

**📖 Documentación: [Storybook en GitHub Pages](https://emanosalva-ux.github.io/Humanist-DS/)** (se actualiza al hacer push a `main`). Es la única fuente de la documentación: tokens, reglas de uso, accesibilidad y guías.

Para ejecutarla en tu equipo: [Ejecutar la documentación](docs/README.md#ejecutar-la-documentación).

## Estructura

- `tokens/` — los tokens, en JSON con el formato DTCG: `primitive/`, `semantic/` y un tema por carpeta en `semantic/themes/`.
- `tools/style-dictionary/` — genera `theme.css` y decide el nombre de Tailwind de cada grupo.
- `src/styles/theme.css` — generado, no se edita. `index.css` es el CSS de entrada (Tailwind + fuente + tokens + clases de los componentes).
- `src/tokens/` — parser de `theme.css`, cálculo de contraste y sus tests. Lo usan la documentación y los tests.
- `src/components/` — componentes del sistema, cada uno con su página y sus stories.
- `tools/components/` — compila los componentes a `lib/` con `npm run build:components`: el código, los tipos y los datos que lee el servidor MCP. `lib/` se sube al repo y no se edita (un test avisa si quedó desactualizado).
- `src/docs/` — componentes de la documentación, generados desde `theme.css`.
- `src/stories/` — la wiki: `Welcome`, `GettingStarted`, `Catalog`, `AIAgents`, `Contributing` y `Changelog` en la raíz, y las secciones `foundations/`, `guides/` y `patterns/`.
- `src/mcp/` — servidor MCP para agentes de IA. Se compila con `npm run build:mcp` a `mcp/server.js`, que se sube al repo (un test avisa si quedó desactualizado).
- `src/check/` — busca en una app las clases que no son de Humanist. El mismo comando la compila a `check/cli.js` (`npx humanist-check`); el servidor MCP la usa en `check_classes`.
- `skills/` — las skills que siguen los agentes de IA en una app: `humanist`, la base común, y las de diseño y frontend. Se instalan juntas, con el paquete.
- `docs/` — documentación interna, para quien mantiene el sistema. No sale en Storybook ni en el paquete.
- `CHANGELOG.md` — los cambios por versión. La página Changelog muestra las versiones publicadas; lo que está en `Sin publicar` solo se ve en el repositorio.
- `CONTRIBUTING.md` — enlaza a la guía Contributing.
- `PENDIENTES.md` — registro de pendientes.

## Publicar una versión

Las apps instalan Humanist desde GitHub con un tag (ver Getting started en Storybook). No se publica en npm. Forman parte del paquete `src/styles`, `lib/`, las páginas `.mdx`, `mcp/`, `check/`, `skills/` y `CHANGELOG.md` (`files` en `package.json`).

1. Decide el número según la tabla «Cómo se elige el número» del skill `release` (`.claude/skills/release/SKILL.md`): *major*, *minor* o *patch*.
2. En `main`: sube `version` en `package.json` y añade la versión a `CHANGELOG.md` con lo que cambia para las apps.
3. Crea y sube el tag:

```bash
git tag v0.2.0
git push origin v0.2.0
```

## Reglas

- Los cambios de tokens se hacen en los JSON de `tokens/`, y después se ejecuta `npm run build:tokens`.
- Un `--foreground-*` nuevo debe agregarse a `src/tokens/contrast-pairs.ts` (con su fondo, o como exento con motivo).
- Idioma de la documentación: los términos clave en inglés y las explicaciones en español (ver `CLAUDE.md`).
