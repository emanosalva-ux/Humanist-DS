# Color

Los colores se organizan en dos niveles: **primitivos** (paleta cruda) y **semánticos** (tokens con intención). En diseño y en código solo se usan los semánticos. La fuente de verdad es `src/styles/theme.css`.

| Nivel | Dónde vive | Rol |
|---|---|---|
| Primitivos | `--palette-<tono>-<paso>` en `:root`, fuera de `@theme` | Paleta cruda. No generan clases y nunca se usan directo |
| Semánticos | `--background-*`, `--foreground-*`, `--border-*`, `--chart-*`, `--effect-*`, con un valor por modo (claro y oscuro) | Tokens con intención. Son los que se usan, a través de sus clases de Tailwind |

## Reglas de uso

1. **Nunca uses primitivos directamente.** Usa siempre un token semántico (un test lo verifica).
2. **Elige el token por su función, no por su color.** Un texto de error usa `text-feedback-error`, no "rojo 700".
3. **Respeta el par fondo/contenido.** Sobre un fondo `accent-<x>` o `*-solid`, el texto o icono es el `on-<x>` correspondiente.
4. **Valida en claro y oscuro.** Todo token semántico debe funcionar en los dos modos.
5. Si un token no existe para tu caso, no lo inventes: propónlo para la librería (ver [naming.md](naming.md)).

### Primitivos: `--palette-<tono>-<paso>`

Tonos: `primary` (marca), `neutral` (grises de la UI; además de la escala estándar incluye los pasos `850` y `1000`, que se usan sobre todo para superficies en modo oscuro), `red`, `orange`, `yellow`, `green`, `blue` y `purple`. Número más bajo = más claro.

### Vocabulario de grupos semánticos

Se repite en `background`, `foreground` y `border`:

| Grupo | Para qué sirve |
|---|---|
| *(raíz)* | Estructura neutra de la interfaz (page, surface, default, heading…) |
| `accent` | Color de categoría o etiquetado, sin significado de estado (badges, tags, avatares) |
| `feedback` | Estados del sistema: `success`, `warning`, `error`, `info` |
| `action` | Elementos interactivos: botones, links, controles |
| `on-color` | Contenido sobre fondos oscuros o saturados |

Nombres de acento: `primary`, `green`, `orange`, `gray`, `red`, `purple`, `blue`, `yellow`.

### Sufijos

| Sufijo / prefijo | Significado | Ejemplo |
|---|---|---|
| `-solid` | Versión fuerte del fondo de acento | `--background-accent-green-solid` |
| `-alpha` | Versión con transparencia | `--background-accent-gray-alpha` |
| `-hover` | Estado de interacción de un control | `--background-action-base-solid-hover` |
| `-active` | Serie seleccionada o destacada en gráficos | `--chart-green-active` |
| `on-<x>` | Contenido que va encima del fondo `<x>` | `--foreground-accent-on-green` |
| `-small` | Variante para componentes pequeños | `--background-action-secondary-small` |
| `-1`, `-2`… | Niveles jerárquicos dentro de un rol | `--background-page-1`, `--chart-primary-3` |

### `--background-*` (clases `bg-*`)

| Subgrupo | Uso |
|---|---|
| `page-1`, `page-2`, `surface`, `raised`, `disabled`, `overlay` | `page-1` = lienzo; `page-2` = solo para el fondo del frame del UI Shell; `surface` = capa de contenido; `raised` = elementos elevados (modales, menús); `overlay` = velo detrás de modales y drawers; `disabled` = controles deshabilitados |
| `accent-<color>` · `-solid` · `-alpha` | Fondos de categoría: suave, fuerte o translúcido |
| `feedback-<estado>` | Fondo suave de alertas, toasts y banners: `success`, `warning`, `error`, `info` |
| `feedback-<estado>-solid` | Fondo fuerte del estado |
| `action-*` | Botones y controles. `base-solid` (CTA principal) y `base-solid-hover`; `primary-hover` y `primary-small-hover`; `secondary-hover`, `secondary-small` y `secondary-small-hover`; `destructive` y `destructive-hover`. Los botones `primary` y `secondary` no tienen fondo en reposo: solo existe su token `-hover` |

**Modo oscuro:** las superficies se invierten. En oscuro, `page-1` usa `neutral-900`, `surface` usa `neutral-850` y `raised` usa `neutral-950`.

### `--foreground-*` (clases `text-*`; textos e iconos comparten token)

| Subgrupo | Uso |
|---|---|
| raíz | Jerarquía de lectura: `heading` > `default` > `secondary` > `caption`; además `placeholder` |
| `feedback-<estado>` | Mensajes de estado sobre fondo neutro: `success`, `warning`, `error`, `info` |
| `feedback-on-<estado>` | Texto sobre el fondo **sólido** del estado (`--background-feedback-<estado>-solid`) |
| `accent-<color>` · `accent-on-<color>` | Texto de categoría · texto sobre fondo de acento sólido (`on-primary`, `on-green`…) |
| `action-*` | `on-base`, `default`, `primary`, `primary-hover`, `link`, `destructive`, `disabled` (texto de controles deshabilitados) y `on-disabled` (texto sobre `--background-disabled`) |
| `on-color-*` | `default`, `secondary`, `caption` sobre fondos oscuros o de marca |

### `--border-*` (clases `border-*` y `divide-*`)

| Subgrupo | Uso |
|---|---|
| raíz | `default` (divisores y contornos), `secondary` (más contraste), `caption` (sutil), `on-color` |
| `accent-<color>` | Contorno de elementos de categoría |
| `feedback-<estado>` | Inputs con error, alertas con borde |
| `action-*` | Bordes de controles en reposo y en `-hover` |

### `--chart-*` (clases `fill-chart-*`, `stroke-chart-*`, `bg-chart-*`)

- `<color>`: serie en reposo. `<color>-active`: serie resaltada.
- `primary-1 … primary-6`: escala secuencial de marca (de claro a oscuro).
- En gráficos solo se usan estos tokens.

### `--effect-*`

- `--effect-shadow-subtle`, `--effect-shadow-default`, `--effect-shadow-strong`: color de las sombras (ver [elevation.md](elevation.md)).
- `--effect-focus`: color del anillo de foco (`ring-focus`, `outline-focus`).

### Opacidad

- `opacity-disabled` (35 %): opacidad única para atenuar un elemento completo deshabilitado.

## Tokens relacionados

Definidos en `src/styles/theme.css`. La página Foundations/Colores de Storybook muestra cada token con su valor en claro y oscuro.

## Do / Don't

- ✅ `text-feedback-error` para un mensaje de error.
- ❌ El primitivo `--palette-red-700` directamente en un componente.
- ✅ Texto `text-accent-on-green` sobre `bg-accent-green-solid`.
- ❌ Reutilizar tokens de `background` o `feedback` en gráficos.
