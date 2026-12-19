# Traspaso de sesión · 19-12-2026

Pega este texto al abrir la sesión local de Claude Code. Cuando ya no haga falta, borra el archivo.

---

Venimos de una sesión de Claude Code en la nube sobre este repositorio (Humanist DS). Todo el trabajo está en `main`. Contexto:

## Estado

- **Versión 0.1.0 en `main` (commit `ec98180`), sin tag.** Desde la nube no se pudieron subir tags. Lo primero es crear el tag y comprobar que se instala:

  ```bash
  git pull origin main
  git tag -a v0.1.0 ec98180 -m "Humanist DS 0.1.0: primera versión instalable"
  git push origin v0.1.0
  ```

  Comprobación: en una app de prueba con Vite y Tailwind v4, `npm install github:emanosalva-ux/Humanist-DS#v0.1.0`, `@import "humanist-ds";` en el CSS y `vite build`. Deben generarse las clases (`bg-surface`, `bg-loading`…) y cargarse Manrope.
- **Pendientes:** `PENDIENTES.md`. Solo queda la sección Componentes: Chart, Skeleton, la sección Components en Storybook y el estado `loading` de los componentes de datos. Aún no empieza la fase de componentes.

## Decisiones tomadas

- **Distribución:** desde GitHub con tags, no en npm (`private: true` se mantiene). `package.json` expone `humanist-ds`, `/theme.css`, `/fonts.css` e `/index.css`; `files` solo incluye `src/styles`. Versiones con SemVer explicado en Reference/Changelog; cómo publicar, en el README.
- **Sin component tokens:** lo propio de un componente (por ejemplo, el ancho de Card) se resuelve dentro de él con la escala y los semantic tokens. Está en Tokens/Naming.
- **Rol de carga:** `background-loading` y `background-loading-highlight` (clases `bg-loading*`). Light: neutral-100 → 50. Dark: neutral-800 → 700. Un test exige que la franja sea más clara que la base y que la base se distinga de `page-1`, `surface` y `raised` en los dos modos.
- **Skeleton, por ahora solo documentación:** Guides/Skeleton loading tiene las reglas (retardo de 300 ms, mínimo visible de 500 ms, forma, motion, accesibilidad) y la especificación para construirlo. Modelo: un primitivo, presets solo si aportan una regla (`SkeletonText`) y un estado `loading` en cada componente de datos; nada de `CardSkeleton`.
- **Motion:** los bucles de carga son la única excepción a la escala de duraciones y curvas.
- **Modos:** se llaman `light` y `dark` en la documentación, el selector de Storybook y los tests.
- **Fuente:** `fonts.css` importa `@fontsource-variable/manrope/wght.css`; la familia es `"Manrope Variable"` (en `--font-sans`). La documentación usa `var(--font-sans)`.
- **Accesibilidad:** `a11y.test: "error"` en Storybook. Hoy solo cubre la story Utilities y en modo light.

## Forma de trabajar

- Documentación en español, con los términos clave en inglés.
- El uso de un token se documenta como regla (cuándo aplica), no como lista de componentes.
- `PENDIENTES.md` solo lista lo pendiente: lo terminado se borra y se anota en el commit y en el Changelog.
- Antes de subir: `npm test`, `npm run typecheck` y, si se tocan stories, `npm run test:stories`. Lo visual se comprueba en light y en dark.

## Siguiente paso sugerido

Reformular el pendiente de Chart como "documentar los patrones de las series en una guía; implementarlos en la fase de componentes", con el mismo criterio que el Skeleton.
