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
- `src/docs/` — componentes de la documentación, generados desde `theme.css`.
- `src/stories/` — la wiki, por secciones: `getting-started/`, `foundations/`, `tokens/`, `guides/` y `reference/`.
- `PENDIENTES.md` — registro de pendientes.

## Reglas

- Los cambios de tokens se hacen en `theme.css`; los primitivos (`--palette-*`, `--scale-*`, `--alpha-*`) nunca se usan fuera de él.
- Un `--foreground-*` o `--border-*` nuevo debe agregarse a `src/tokens/contrast-pairs.ts` (con su fondo, o como exento con motivo).
- Idioma de la documentación: los términos clave en inglés y las explicaciones en español (ver Getting started / Language en Storybook).
