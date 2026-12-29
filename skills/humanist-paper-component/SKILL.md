---
name: humanist-paper-component
description: Lleva a Paper un componente de Humanist que ya existe en el código, enlazado a él, o actualiza el que hay. Úsala cuando pidan crear, traer, sincronizar o actualizar un componente de Humanist en Paper, y cuando al diseñar una pantalla falte en el archivo uno que sí está en el código. No la uses para un componente que no existe en Humanist, eso es una carencia, ni para diseñar pantallas (`humanist-paper-screen`).
---

# Traer un componente a Paper

Antes, carga la skill `humanist`, haz su paso 1 y lee su `paper.md`. Los demás pasos no hacen falta para esto.

El código manda: Paper recibe el componente, nunca al revés. Comprueba con `list_components` que existe. Si no existe, es una carencia: para, como en el
paso 3 de `humanist`.

Lee la guía `components/creating` de Paper.

## Si no está en el archivo

1. **Lee el original:** su página, con `get_doc`, y sus clases, en `node_modules/humanist/lib/index.js`. Es corto: léelo entero una vez. Saca el valor de
   cada clase de `list_tokens`.
2. **Créalo** con `write_jsx_component`, con el nombre, las props, las opciones y los valores por defecto del código. Trae antes los que lleva
   dentro. El texto de cualquier componente es una instancia de `Text`. Eso vale solo
   en Paper: en el código, un `Button` no lleva un `Text` dentro. Si lleva un icono y el archivo tiene `Icon`, su prop es el nombre (`string`, vacío si no hay
   icono) y dentro va `{iconLeft && <Icon icon={iconLeft} size="md" style={{ color }} />}`, con el tamaño del código y el color de su variante. `style` es solo
   para eso: admite colores que `foreground` no tiene, como el del texto sobre `primary`.
3. **Enlázalo** con `set_component_link`: `exportName` con su nombre, `importSource: "humanist/components"` y la versión instalada.
4. **Compruébalo** en un marco aparte, con una instancia de cada variante y una sola captura. Prueba también a cambiar una prop.

## Si ya está, pero no coincide con el código

1. Compara sus props, opciones, valores por defecto y clases con los del código.
2. Enseña cada diferencia, con lo que hay en Paper y lo que hay en el código, y **espera el visto bueno:** el cambio afecta a todas sus instancias.
3. Cambia solo lo aprobado, actualiza la versión del enlace y compruébalo como uno nuevo.

## Lo que Paper hace distinto

- **Los estados** (hover, pressed, focus) no ocurren solos. Añade una prop `state` para enseñarlos, y di en su descripción que solo existe en Paper.
- **Nada se hereda.** Lo que en el código toma de su alrededor, como el tamaño de un `Link` o el color de un icono, aquí se pone a mano.
- **Un token se escribe entero:** `'var(--text-sm)'`. Si lo armas por partes, Paper lo rechaza.
- **Al cambiar una etiqueta por un componente,** no le dejes el `$id` que tenía la etiqueta: las instancias que ya existen se quedarían sin él.

Al terminar, di qué componentes has traído o cambiado. Si venías de `humanist-paper-screen`, sigue con la pantalla.
