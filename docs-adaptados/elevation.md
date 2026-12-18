# Elevación

Las sombras son niveles de elevación (`--shadow-elevation-*`), que combinan los colores de sombra `--effect-shadow-*`. Se aplica siempre el nivel con su clase, no las piezas sueltas.

## Convención de nombres

### Niveles: `elevation-<nivel>[-<dirección>]`

- **Nivel**: número de 1 a 4. Cuanto más alto, más lejos del fondo está el elemento. Los niveles se nombran por nivel, no por componente: un componente nuevo usa un nivel que ya existe.
- **Dirección**: sufijo opcional cuando la sombra no cae hacia abajo (`-left`). Si no lleva sufijo, la sombra cae hacia abajo.
- El foco no es elevación: va aparte, con `ring-focus` (ver [accessibility.md](accessibility.md)).
- Sin espacios, en minúsculas y con guion entre palabras (ver [naming.md](naming.md)).

### Colores de sombra: `--effect-shadow-<intensidad>`

Por intensidad: `subtle` < `default` < `strong`. Cambian por modo, así que la misma clase sirve en claro y oscuro:

| Token | Claro | Oscuro |
|---|---|---|
| `--effect-shadow-subtle` | `neutral-950` al 5 % | `neutral-1000` al 10 % |
| `--effect-shadow-default` | `neutral-950` al 10 % | `neutral-1000` al 15 % |
| `--effect-shadow-strong` | `neutral-950` al 15 % | `neutral-1000` al 20 % |

## Reglas de uso

### Niveles

| Clase | Uso |
|---|---|
| `shadow-elevation-1` | Elementos apenas separados del fondo: segmento seleccionado en Segmented Button |
| `shadow-elevation-2` | Dropdowns, menús y popovers |
| `shadow-elevation-3` | Notificaciones flotantes (toast) |
| `shadow-elevation-3-left` | Paneles laterales que entran por la derecha |
| `shadow-elevation-4` | Modales y diálogos |

Composición de cada nivel (x, y, blur, spread, color):

| Nivel | Capa 1 | Capa 2 |
|---|---|---|
| `elevation-1` | 0, 2, 2, 0, `subtle` | — |
| `elevation-2` | 0, 2, 2, 0, `subtle` | 0, 8, 16, -4, `default` |
| `elevation-3` | 0, 4, 8, -2, `subtle` | 0, 12, 16, -4, `default` |
| `elevation-3-left` | -4, 0, 8, 0, `subtle` | -16, 0, 32, -8, `default` |
| `elevation-4` | 0, 8, 16, -4, `subtle` | 0, 24, 48, -8, `strong` |

### Añadir una sombra

1. Busca primero un nivel que ya exista. Si el componente se parece a otro con el mismo nivel, reutilízalo.
2. Un nivel nuevo solo entra si queda claramente entre dos existentes o por encima de `4`. Entonces se crea como `--shadow-elevation-<n>` en `theme.css` y se documenta aquí.

### Superficies

La elevación también se expresa con el fondo: `bg-page-1` y `bg-surface` para capas de contenido, `bg-raised` para elementos elevados y `bg-overlay` para el velo detrás de modales y drawers (ver [color.md](color.md)).

## Tokens relacionados

`--shadow-elevation-*` y `--effect-shadow-*` en `src/styles/theme.css`. Foundations/Sombras en Storybook.

## Do / Don't

- ✅ Menú desplegable con `shadow-elevation-2` y `bg-raised`.
- ✅ Un componente nuevo que flota sobre el contenido usa un nivel existente.
- ❌ Crear un nivel con el nombre de un componente (`shadow-tooltip`).
- ❌ Crear una sombra nueva combinando piezas sin convertirla en nivel.
