# Espaciado y rejilla

El espaciado y las medidas **no tienen tokens propios**: usan la escala por defecto de Tailwind, múltiplos de 4 px. La clase es **px ÷ 4** (16 px = `p-4`, 32 px = `p-8`). 1 px es `px` y 2 px es `0.5`.

## Reglas de uso

### Espaciado: gap y padding

- Espacio **entre** y **dentro** de elementos: gap y padding de auto-layout, `p-*`, `gap-*`, `m-*`, `space-*`.
- Usa siempre un valor de la escala, nunca un número suelto (`p-[13px]`).

| Valor | Clase |
|---|---|
| 4 px | `p-1` |
| 8 px | `p-2` |
| 12 px | `p-3` |
| 16 px | `p-4` |
| 20 px | `p-5` |
| 24 px | `p-6` |
| 32 px | `p-8` |
| 36 px | `p-9` |
| 40 px | `p-10` |
| 44 px | `p-11` |
| 48 px | `p-12` |
| 56 px | `p-14` |
| 64 px | `p-16` |
| 72 px | `p-18` |
| 80 px | `p-20` |

A partir de 56 px, cada paso suma 8 px (hasta 640 px = `p-160`). Foundations/Espaciado en Storybook muestra la escala completa.

#### Excepciones

Únicos valores de espaciado fuera de la escala. Si aparece otra, se añade aquí.

| Dónde | Valor | Por qué |
|---|---|---|
| `Avatar Group` · slot `avatars` | −12 px (`-space-x-3`) | Superposición de los avatares; la escala de espaciado no tiene valores negativos |

### Medidas

- Anchos y altos fijos: alturas de controles, tamaños de iconos y avatares, anchos de paneles, anchos máximos de contenido.
- Se aplican con `w-*`, `h-*`, `size-*`, `max-w-*`… con la misma escala (px ÷ 4): 16 px = `size-4`, 32 px = `size-8`, 288 px = `w-72`.
- No se usan para espaciado.

### Anchos de layout con nombre

Son tokens propios (`--container-*`) para los anchos que decide quien arma la pantalla: `max-w-content-md`, `w-sidebar`, `w-dialog`, `max-w-popover`…

### Breakpoints

Son los de Tailwind: `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536. Los tamaños de pantalla con los que se diseña (1280, 1440 y 1920 en desktop, 393 en mobile) son solo tamaños de lienzo, no breakpoints de código.

### Anchos máximos de contenido

| Clase | Ancho | Uso |
|---|---|---|
| `max-w-content-sm` | 720 | Contenido enfocado: formularios |
| `max-w-content-md` | 832 | Contenido enfocado: menús y tablas de menos de 4 columnas. Son pantallas tipo menú que, aunque algunas puedan ser tablas, tienen muchos registros que pueden seguir creciendo |
| `max-w-content-lg` | 1024 | Contenido amplio: dashboards, consultas y vistas con datos más densos, sin tablas de 4 o más columnas |
| `max-w-content-full` | fluido | Contenido muy amplio: tablas de 4 o más columnas, calendarios |

1. El contenido se **centra** horizontalmente; el espacio sobrante a cada lado es margen flexible.
2. El contenido nunca se estira más allá de su ancho máximo: en pantallas más grandes solo crecen los márgenes.
3. El ancho siempre se aplica con la clase, nunca con valores fijos.
4. Una tabla tiene entre 3 y 12 columnas, contando todas (`select` y `actions` incluidas). Cómo elegirlas y cuándo llevar datos a una pantalla de detalle: ver [Table](../components/table/usage.md#columnas-ancho-y-pantalla-de-detalle).

## Tokens relacionados

`--container-*` y `--dialog-max-height` en `src/styles/theme.css`; la escala de espaciado es la de Tailwind. Foundations/Layout y Foundations/Espaciado en Storybook.

## Do / Don't

- ✅ Padding de un campo con `px-6 py-4`.
- ❌ Usar una medida fija (`w-72`) como gap o padding.
- ❌ Fijar el ancho del contenido en px sin la clase `max-w-content-*`.
