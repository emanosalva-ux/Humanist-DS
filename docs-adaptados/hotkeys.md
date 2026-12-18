# Hotkeys

Registro de los atajos de teclado del producto. Aquí se define el formato y las reglas; la tabla recoge cada atajo, qué hace y dónde vale. Se completa a medida que las pantallas los incorporan.

Estado: **borrador**. Los atajos de abajo salen de Figma (HIS EP-02) y están **por validar** con producto y desarrollo.

## Reglas de uso

- Un atajo representa una acción que ya existe con el ratón; nunca es la única vía (WCAG 2.1.1).
- El mismo atajo no puede significar dos acciones en la misma pantalla. En cada fila de la tabla se indica dónde vale.
- Si el atajo se muestra en la interfaz (por ejemplo, en un `Contextual Menu Item`), debe funcionar de verdad. No se muestran atajos de relleno.
- No se usan atajos que el navegador o el sistema ya reservan (Ctrl+T, Ctrl+W, Ctrl+R, F5, F12, etc.).
- Los atajos que son solo una letra, con o sin Shift, se desactivan mientras el foco está en un campo de texto (`Input Field`, `Text Area`, `Search`); si no, escribir esa letra los dispararía.
- Los atajos de una sola tecla de carácter deben poder desactivarse o cambiarse, o valer solo con el foco en el componente que los usa (WCAG 2.1.4). Pendiente decidir cuál de las dos vías se aplica (ver «Decisiones por tomar»).
- Cada atajo se anuncia a los lectores de pantalla con `aria-keyshortcuts` en el elemento (ver [accesibilidad](accessibility.md)).

## Formato

El formato con el que se escribe un atajo en la interfaz y en esta documentación. **Propuesta, pendiente de decisión**: texto con `+` y nombres de tecla en inglés tal como aparecen en el teclado (`Shift+A`, `Ctrl+Enter`).

- `Shift`, `Ctrl`, `Alt`, `Enter`, `Esc`; letras en mayúscula.
- Sin símbolos de Mac (⇧⌘): hoy conviven en Figma `Shift+A`, `Ctrl+Enter` y `⇧⌘A`.
- En Mac se muestra el equivalente (`Ctrl` ↔ `⌘`); definir cuando se confirme si hay usuarios en Mac.

## Registro

| Acción | Atajo | Dónde vale | Se muestra | Estado | Fuente |
|---|---|---|---|---|---|
| Activar / Desactivar | `Shift+A` | Opciones de una fila de tabla | Sí, en el `Contextual Menu` | Por validar | HIS EP-02 `4099:19190` |
| Exportar | `Ctrl+Enter` | Opciones de una fila de tabla | Sí, en el `Contextual Menu` | Por validar | HIS EP-02 `4099:19191` |
| Ir al registro de seguridad | `Shift+R` | Opciones de una fila de tabla | No (el hotkey está definido pero oculto en Figma) | Por validar | HIS EP-02 `4099:19193` |

Fuente de la lectura: instancia `Contextual Menu` `4099:19194`, página `↳ Motivos de negación` del archivo `HIS - EP-02 - Parametrización`.

### Descartados

- `⇧⌘A` en "Editar" y "Desactivar" (menú "Fila" `4086:3466`): es el valor por defecto de `Contextual Menu Item` repetido en dos acciones; no se toma como atajo real.

## Decisiones por tomar

- [ ] **Alcance:** si estos atajos valen con el menú abierto, o con la fila seleccionada o enfocada, o en toda la pantalla.
- [ ] **Teclas de una sola letra (WCAG 2.1.4):** `Shift+A` y `Shift+R` son atajos de carácter. Decidir si se cambian por combinaciones con `Ctrl` o `Alt`, si se pueden desactivar, o si solo valen con el foco en la fila.
- [ ] **Formato** (ver arriba) y equivalentes en Mac.
- [ ] **Tecla de "Ir al registro de seguridad":** decidir si se muestra o se queda oculta, y por qué.
- [ ] **Conflicto potencial:** `Ctrl+Enter` suele usarse para enviar un formulario; confirmar que no choca con los formularios de la misma pantalla.

## Referencias

- [Contextual Menu](../components/contextual-menu/usage.md): donde se muestran hoy los atajos.
- WCAG 2.2: 2.1.1 Teclado, 2.1.4 Atajos de teclado de un solo carácter.
