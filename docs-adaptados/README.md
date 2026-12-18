# Guías adaptadas al sistema de tokens de código

Versión de las guías de diseño con los nombres de `src/styles/theme.css` como única referencia. Reemplazan a los `.md` originales.

| Archivo | Qué cambió |
|---|---|
| `color.md` | Nombres de código (`--background-*`…); `surface` en vez de `surface-1/2`; `default` en vez de `base`; `-hover` en vez de `-event`; `blue` en vez de `light-blue`; `caption` sin niveles; paleta real (8 tonos; `neutral` con 850 y 1000, sin 75 ni 750); superficies oscuras reales; sin la frase "red → rose…" |
| `typography.md` | Tokens `--text-*` / `--font-weight-*` en vez de la colección de Figma; sin peso `black`; tabla de escala con Mobile; estilos de texto como combinaciones de clases |
| `shape.md` | Radios `xs…xl` y `rounded-full`; grosores como clases de Tailwind |
| `elevation.md` | Clases `shadow-elevation-*`; colores `--effect-shadow-*` con sus valores por modo; foco con `ring-focus` |
| `spacing.md` | Escala de Tailwind (px ÷ 4) en lugar de `space/level-N` y `dimension/size-N`; anchos `content-*`; breakpoints de Tailwind |
| `motion.md` | Clases `duration-*` y `ease-*`; sidebar de 288 px; sin variables `--hs-motion-*` |
| `accessibility.md` | Pares de contraste verificados por tests, exentos y fallos conocidos; foco con `--effect-focus`; `text-xs` |
| `iconography.md` | `stroke-icon` (1.5 px) y tamaños `size-4` / `size-5` |
| `naming.md` | Sección de tokens con nombres de código; `blue` en la propiedad `color` |
| `content.md`, `hotkeys.md` | Sin cambios |

No se tocaron los enlaces a otras carpetas del repo original (`../components/…`, `design/copy/`) porque no se pueden comprobar desde aquí.
