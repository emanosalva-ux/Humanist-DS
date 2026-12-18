# Iconografía

Los iconos son de **[Lucide](https://lucide.dev)** (repositorio: [github.com/lucide-icons/lucide](https://github.com/lucide-icons/lucide)). En código se usa su paquete para el framework del proyecto (por ejemplo `lucide-react`) y se busca el icono por su nombre en Lucide.

## Estilo

- **De línea** (outline), sin versiones rellenas.
- **Puntas y uniones redondeadas** (`stroke-linecap` y `stroke-linejoin`: `round`), como en Lucide.

## Reglas de uso

- **Trazo:** todos los iconos usan `stroke-icon` (1.5 px).
- **Color:** iconos y textos comparten tokens (`text-*`, que usan `currentColor`). Un icono junto a un texto usa el mismo token que el texto, salvo que el componente indique otro.
- **Tamaño:** el más habitual es 16 px (`size-4`); en algunos componentes se usa 20 px (`size-5`).
- En los componentes, los iconos intercambiables se exponen con una propiedad de intercambio de instancia, normalmente junto a un booleano `show…` (ver [naming.md](naming.md)).

## Tokens relacionados

`stroke-icon` en `src/styles/theme.css`; colores `--foreground-*`; tamaños de la escala de Tailwind (ver [spacing.md](spacing.md)).

## Do / Don't

- ✅ Icono de 16 px (`size-4`) con `stroke-icon`.
- ❌ Cambiar el grosor del trazo de un icono a mano.
