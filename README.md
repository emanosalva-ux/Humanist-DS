# Humanist DS

Sistema de diseño de Humanist. Fuente de verdad de los tokens: `src/styles/theme.css`
(Tailwind v4, CSS-first).

**📖 Documentación: [Storybook en GitHub Pages](https://emanosalva-ux.github.io/Humanist-DS/)** (se actualiza al hacer push a `main`). Es la única fuente de la documentación: tokens, reglas de uso, accesibilidad y guías.

```bash
npm install
npm run storybook        # http://localhost:6006
npm test                 # tokens + contraste WCAG (Node, sin navegador)
npm run test:stories     # stories + a11y (requiere: npx playwright install chromium)
npm run build-storybook  # storybook-static/
```

## Estructura

- `src/styles/theme.css` — tokens. `index.css` es el CSS de entrada (Tailwind + fuente + tokens).
- `src/tokens/` — parser de `theme.css`, cálculo de contraste y sus tests. Lo usan la documentación y los tests.
- `src/components/` — componentes del sistema, cada uno con su página y sus stories. Aún no se publican en el paquete.
- `src/docs/` — componentes de la documentación, generados desde `theme.css`.
- `src/stories/` — la wiki: `Welcome`, `GettingStarted`, `Catalog`, `AIAgents`, `Contributing` y `Changelog` en la raíz, y las secciones `foundations/`, `guides/` y `reference/`.
- `src/mcp/` — servidor MCP para agentes de IA. Se compila con `npm run build:mcp` a `mcp/server.js`, que se sube al repo (un test avisa si quedó desactualizado).
- `tools/tokens/` — gestor de tokens de color, herramienta interna y local (`npm run tokens`). Ver su [README](tools/tokens/README.md).
- `CHANGELOG.md` — los cambios por versión. La página Changelog muestra las versiones publicadas; lo que está en `Sin publicar` solo se ve en el repositorio.
- `CONTRIBUTING.md` — enlaza a la guía Contributing.
- `PENDIENTES.md` — registro de pendientes.

## Publicar una versión

Las apps instalan Humanist DS desde GitHub con un tag (ver Getting started / Installation en Storybook). No se publica en npm. Forman parte del paquete `src/styles`, las páginas `.mdx`, `mcp/` y `CHANGELOG.md` (`files` en `package.json`).

1. Decide el número según la tabla «Cómo se elige el número» del skill `release` (`.claude/skills/release/SKILL.md`): *major*, *minor* o *patch*.
2. En `main`: sube `version` en `package.json` y añade la versión a `CHANGELOG.md` con lo que cambia para las apps.
3. Crea y sube el tag:

```bash
git tag v0.2.0
git push origin v0.2.0
```

## Reglas

- Los cambios de tokens se hacen en `theme.css`.
- Un `--foreground-*` o `--border-*` nuevo debe agregarse a `src/tokens/contrast-pairs.ts` (con su fondo, o como exento con motivo).
- Idioma de la documentación: los términos clave en inglés y las explicaciones en español (ver Getting started / Language en Storybook).
