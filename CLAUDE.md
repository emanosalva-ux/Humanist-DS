# Humanist DS · Contexto del proyecto

Sistema de diseño "Humanist". Web, React, modo claro y oscuro.
Comunicación con el equipo en español.

## Objetivo

1. Pasar el sistema de diseño de Figma a código, que es la **única fuente de
   verdad**.
2. Documentar tokens y componentes en **Storybook**, para que diseño pueda
   gestionar los componentes desde ahí.
3. Más adelante, migrar el diseño de Figma a **Paper** (Paper lee las
   variables CSS y exporta componentes React).

## Estado actual

- `src/styles/theme.css`: todos los tokens, en Tailwind v4 (CSS-first). Ya
  es la fuente de verdad; los tokens de Figma están congelados.
- `PENDIENTES.md`: registro de lo pendiente. Actualizarlo al cerrar o abrir
  temas (marcar `[x]` con fecha; lo descartado va a "Descartado" con motivo).
- Todavía no hay `package.json`, Storybook ni componentes.

## Arquitectura de tokens (`theme.css`)

El archivo está comentado por secciones; leer su cabecera antes de editarlo.

1. **Primitivos** (`--palette-*` en `:root`, fuera de `@theme`): no generan
   clases. Nunca usarlos directo en componentes.
2. **Semánticos** por modo: `:root, [data-theme="light"]` y
   `[data-theme="dark"]`. Nombres `--background-*`, `--foreground-*`,
   `--border-*`, `--chart-*`, `--effect-*`.
3. **`@theme inline`** (colores y sombras) y **`@theme`** (tipografía, radios,
   motion, opacidad, layout). Cada color vive en el namespace de UNA propiedad:
   `--background-color-*` → `bg-*`, `--text-color-*` → `text-*`,
   `--border-color-*` → `border-*` y `divide-*`, `--ring-color-focus`.
   Excepción: `chart`, que usa `--color-chart-*` (sirve en fill, stroke, bg…).

Decisiones clave:
- Modo oscuro con `data-theme="dark"` (`@custom-variant dark`), no con la
  preferencia del sistema.
- Se quitaron los valores por defecto de Tailwind en color, sombras, radios,
  pesos, curvas y tamaños de texto. Spacing, contenedores por defecto y
  breakpoints se mantienen.
- Spacing y dimensiones de Figma (`level-N`, `size-N`) son múltiplos de 4px:
  se usa la escala numérica de Tailwind (`p-4`, `w-78`). Tabla en la sección 7.
- Tipografía: Manrope. El tamaño incluye interlineado y tracking
  (`text-sm`); el peso va aparte (`font-medium`). Títulos: `text-h1`,
  `text-h2`. El tamaño de 16px se llama `md`, no `base`. Pesos: 400–800.
- Layout con escala nominal: `content` (sm/md/lg/full), `sidebar`
  (default/wide), `panel` (popover, popover-wide, sheet, sheet-wide, dialog,
  toast) → `max-w-content-md`, `w-dialog`, `max-h-dialog`…
- Los anchos propios de un componente (Card/Panel 312, Tooltip 280…) NO son
  tokens de layout: van dentro del componente con la escala numérica.
- `action/secondary-hover` y `action/secondary-small` tienen el mismo valor a
  propósito (superficie amplia vs. pequeña). No unificarlos.

Comportamientos de Tailwind v4.3 ya verificados:
- Si existen `--text-X` y `--text-color-X` con el mismo nombre, se pierde el
  tamaño. Por eso no hay colores llamados como tamaños.
- `--fill-color-*` no existe como namespace; los íconos usan `currentColor`
  con `text-*`.
- `--container-*` no genera alturas: por eso existe `@utility max-h-dialog`.

## Figma

Archivo "Humanist - DS" (fileKey `zQRRhTBBmtvGPD735SJ20Y`). Colecciones de
variables: `.primitives`, `color`, `typography`, `effects`, `border`,
`spacing`, `dimension`, `layout`, `motion`, `opacity`, `screens`. Si cambias
un token en `theme.css` mientras los componentes sigan en Figma, replicar el
cambio ahí para que diseño y código no se separen.

## Forma de trabajo

- Antes de cambios grandes o decisiones de diseño, proponer con argumentos y
  trade-offs, y esperar aprobación.
- Señalar lo que esté mal planteado, aunque no se haya preguntado.
- Verificar antes de afirmar (compilar, medir contraste, revisar Figma).
- Trabajo en rama; subir a `main` solo cuando se pida.
