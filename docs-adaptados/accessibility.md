# Accesibilidad global

El sistema cumple **WCAG 2.2, nivel AA**. Estas reglas aplican a todos los componentes, patterns y templates; cada elemento detalla las suyas en su `accessibility.md`.

## Reglas de uso

### 1. Contraste

| Qué | Mínimo |
|---|---|
| Texto normal | 4.5:1 |
| Texto grande (desde 18 px, o 14 px en negrita) | 3:1 |
| Bordes, iconos y partes de controles necesarias para usarlos (borde de un campo, círculo del radio, thumb del scrollbar) | 3:1 |
| Elementos deshabilitados | Exentos |

- Se valida en los modos **Light y Dark**.
- Todo par de texto, borde funcional y foco se verifica con pruebas automáticas (`src/tokens/contrast.test.ts`) en claro y oscuro; un token nuevo de texto, borde o foco debe entrar en la tabla de pares o en la de exentos, con su motivo. Las pruebas exigen 4.5:1 a **todo** el texto, sin distinguir texto grande: es más estricto que la regla.
- Exentos: elementos deshabilitados y bordes decorativos (divisores como `--border-default`, `--border-secondary` y `--border-caption`; bordes de botones que se identifican por su texto).
- Fallos conocidos, pendientes de decisión: `--foreground-placeholder` en claro sobre `--background-page-2` (4.38:1) y `--background-surface` (4.27:1); `--foreground-accent-green` sobre `--background-accent-green-alpha` en claro (4.26:1); `--foreground-on-color-caption` sobre `--background-action-base-solid` (3.77:1).

### 2. Foco visible

- Todo elemento interactivo muestra un indicador de foco al recibir foco con teclado, y el foco nunca queda tapado por otros elementos (barras fijas, menús).
- **Los componentes no dibujan su propio estado de foco.** Se usa el componente **Focus Ring**:
  - Se pone el elemento interactivo en su propiedad `content` (intercambio de instancia).
  - Dibuja un borde del color `--effect-focus` (`ring-focus` / `outline-focus`), separado 4 px del elemento por todos los lados, que se estira con el contenido.
  - Variante `radius` = `4` · `8` · `12` · `16` · `20` · `full` (radio del anillo): siempre la del radio del elemento + 4 px, para que el anillo quede concéntrico. Detalle en [Focus Ring](../components/focus-ring/usage.md).
- En código, el indicador de foco reproduce el mismo anillo con `:focus-visible`.
- Los elementos interactivos que ya tienen su propio estado `focus` (`Search` y los campos de texto) no usan Focus Ring: muestran su variante `state=focus`, que usa `ring-2 ring-focus`.

### 3. Tamaño del área interactiva

- Mínimo **24 × 24 px** por elemento interactivo.
- El área incluye la etiqueta: en un radio o checkbox cuenta también el texto, no solo el control.
- Si un elemento es más pequeño, debe tener al menos 24 px de separación respecto a otros elementos interactivos.

### 4. Teclado

- Todo se puede usar sin mouse.
- El orden de Tab sigue el orden visual.
- Esc cierra menús, modales y drawers, y devuelve el foco al elemento que los abrió.
- Las flechas se mueven dentro de los componentes compuestos (grupos de radios, segmentos, menús, listas de resultados); Tab entra y sale del grupo.

### 5. No depender solo del color

- Los errores siempre llevan texto (helper), además del color.
- Lo obligatorio lleva el "*" visual y además se indica en código (`aria-required`).
- Los estados y series de los gráficos llevan etiqueta o patrón, no solo color.

### 6. Texto y zoom

- La interfaz funciona con zoom al 200 % sin perder contenido ni funciones.
- `text-xs` (12 px) solo para metadatos, helpers y contadores; nunca para texto principal.

### 7. Lectores de pantalla

- Todo control tiene un nombre accesible (texto visible o `aria-label`).
- Los iconos decorativos van ocultos (`aria-hidden="true"`).
- Las regiones de la página (landmarks: navegación, cabecera, contenido principal) las define el UI Shell.
- Los cambios dinámicos se anuncian: resultados de búsqueda, errores de validación y toasts (`aria-live`).
- El idioma de la página es `es`.

### 8. Movimiento reducido

- Si el usuario tiene activado `prefers-reduced-motion`, los cambios son inmediatos, sin animación (ver [motion.md](motion.md)).

### 9. Cómo se verifica

- Antes de publicar un componente: revisión con la skill `design:accessibility-review`.
- Todo token de color nuevo se comprueba con las reglas de contraste de este documento.

## Tokens relacionados

- Foco: componente `Focus Ring`, `--effect-focus` (`ring-focus`, `outline-focus`), `--radius-*`.
- `ring-2 ring-focus` (solo en componentes con estado `focus` propio).
- `opacity-disabled`, `--foreground-*`.

## Do / Don't

- ✅ Mostrar el foco de un botón envolviéndolo en `Focus Ring` con el radio que le corresponde.
- ❌ Crear una variante `state=focus` en cada componente solo para dibujar el anillo.
- ✅ Error con borde rojo y helper con el texto del error.
- ❌ Indicar un error solo cambiando el color del borde.
- ❌ Áreas de click menores de 24 × 24 px sin separación suficiente.
