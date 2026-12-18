# Motion

Duraciones y curvas de las animaciones. Las curvas son tokens propios en `src/styles/theme.css`; las duraciones son las clases `duration-*` de Tailwind.

## Reglas de uso

- Si el usuario tiene activado `prefers-reduced-motion`, los cambios son inmediatos, sin animación (variante `motion-reduce:`).
- La salida de un elemento es su entrada reproducida al revés: misma duración, misma distancia y curva invertida.
- Duraciones y curvas siempre con las clases del sistema, nunca con valores sueltos.
- Los valores se eligen por escala o por rol, no por componente: un drawer o un modal reutiliza los del sidebar.

## Animaciones definidas

### Sidebar

| | Entrada | Salida |
|---|---|---|
| Qué se mueve | El sidebar se desplaza en horizontal (`translateX`) | Igual, en sentido contrario |
| Distancia | El ancho del sidebar (`w-sidebar`, 288 px) | El mismo |
| Duración | `duration-300` (300 ms) | `duration-300` (300 ms) |
| Curva | `ease-enter` (desacelera al llegar) | `ease-exit` (la de entrada al revés: acelera al irse) |

- El contenido del sidebar se mueve con él; no tiene fundido propio.

## Tokens relacionados

| Clase | Valor | Uso |
|---|---|---|
| `duration-100` | 100 ms | |
| `duration-150` | 150 ms | |
| `duration-200` | 200 ms | |
| `duration-300` | 300 ms | Sidebar |
| `duration-400` | 400 ms | |
| `ease-enter` (`--ease-enter`) | `cubic-bezier(0, 0, 0.35, 1)` | Elementos que entran o se expanden |
| `ease-exit` (`--ease-exit`) | `cubic-bezier(0.65, 0, 1, 1)` | Elementos que salen o se colapsan |

Foundations/Motion en Storybook muestra las curvas.

## Do / Don't

- ✅ Entrada con `duration-300 ease-enter` y salida con `duration-300 ease-exit`.
- ❌ Duraciones o curvas con valores sueltos (`duration-[250ms]`).
