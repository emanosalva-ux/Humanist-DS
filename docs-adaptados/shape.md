# Forma

Radios de borde y grosores de línea.

## Reglas de uso

### Radios (`--radius-*`, clases `rounded-*`)

| Clase | Valor |
|---|---|
| `rounded-xs` | 4 px |
| `rounded-sm` | 8 px |
| `rounded-md` | 12 px |
| `rounded-lg` | 16 px |
| `rounded-xl` | 20 px |
| `rounded-full` | Píldora o círculo |

La escala es propia de Humanist y distinta a la de Tailwind (`rounded-lg` = 16 px aquí). `rounded-none` y `rounded-full` funcionan igual que en Tailwind.

### Grosores de borde

| Clase | Valor |
|---|---|
| `border` | 1 px |
| `border-2` | 2 px |
| `border-4` | 4 px |
| `border-8` | 8 px |

Los grosores son los de Tailwind: no hay variables propias.

- Referencias habituales: campos y botones con `rounded-sm`; contenedores como menús y la tarjeta principal del UI Shell con `rounded-md`.
- El anillo de foco usa el radio del elemento + 4 px (ver [accessibility.md](accessibility.md)).

## Tokens relacionados

`--radius-*` en `src/styles/theme.css`. Foundations/Radios en Storybook.

## Do / Don't

- ✅ Elementos circulares (radio button, avatar, marcadores) con `rounded-full`.
- ❌ Radios o grosores con valores fijos en px.
