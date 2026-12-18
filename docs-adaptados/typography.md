# Tipografía

Familia del sistema: **Manrope** (`--font-sans`, fuente variable 200–800). Los tokens tipográficos viven en `src/styles/theme.css`. El tamaño incluye su interlineado y su tracking (`text-sm`); el peso va aparte (`font-medium`). Bajo 640 px (breakpoint `sm`) los tamaños de `lg` en adelante y los pesos se adaptan a Mobile.

## Reglas de uso

### Tokens

| Grupo | Variables | Clases |
|---|---|---|
| Familia | `--font-sans` | `font-sans` |
| Pesos | `--font-weight-normal` · `medium` · `semibold` · `bold` · `extrabold` | `font-normal` … `font-extrabold` |
| Tamaños | `--text-xs` · `sm` · `md` · `lg` · `xl` · `2xl` · `3xl` · `4xl` · `5xl` | `text-xs` … `text-5xl` |
| Títulos | `--text-h1` · `--text-h2` | `text-h1`, `text-h2` |

- Cada `--text-<talla>` lleva su `--line-height` y, del `xs` al `lg`, su `--letter-spacing`: usa siempre la clase `text-*` y no combines tamaño e interlineado a mano.
- El tamaño de 16 px se llama `md`, no `base`.
- No existe el peso 900: Manrope llega hasta 800.
- Mobile usa pesos intermedios (450/550/650/750) porque Manrope es variable: `font-medium` vale 500 en desktop y 550 en mobile.

### Escala

| Clase | Desktop | Mobile (< 640 px) |
|---|---|---|
| `text-xs` | 12 / 16 | igual |
| `text-sm` | 14 / 20 | igual |
| `text-md` | 16 / 24 | igual (los 16 px evitan el zoom automático de iOS en inputs) |
| `text-lg` | 20 / 28 | 18 / 28 |
| `text-xl` | 24 / 32 | 20 / 28 |
| `text-2xl` | 28 / 40 | 24 / 32 |
| `text-3xl` | 32 / 48 | 28 / 36 |
| `text-4xl` | 40 / 56 | 32 / 40 |
| `text-5xl` | 48 / 64 | 36 / 44 |
| `text-h1` | 24 / 32 | 22 / 28 |
| `text-h2` | 20 / 28 | 18 / 24 |

### Estilos de texto

Un estilo de texto es una combinación de tamaño y peso. No inventes otras: aplica siempre una de estas.

- **Títulos:** `text-h1` (título de pantalla) y `text-h2` (título de sección), ya con su peso. Los tamaños *display* son `text-3xl`, `text-4xl` y `text-5xl` (cifras destacadas, portadas).
- **Cuerpo y interfaz:**
  - `text-md`: cuerpo por defecto.
  - `text-sm`: interfaz densa, tablas, labels, campos.
  - `text-xs`: captions, helpers y metadatos.
  - `text-lg`: texto destacado.
  - Para links se añade `underline`.

Ejemplo: la etiqueta de un campo es `text-sm font-bold`.

## Tokens relacionados

`--font-sans`, `--font-weight-*`, `--text-*` en `src/styles/theme.css` (sección de tipografía y sección Mobile). Foundations/Tipografía en Storybook muestra la escala y la versión Mobile.

## Do / Don't

- ✅ Etiqueta de un campo con `text-sm font-bold`.
- ❌ Texto con tamaño y peso sueltos que no corresponden a ningún estilo.
- ❌ Usar `text-base` (no existe): el tamaño de 16 px es `text-md`.
