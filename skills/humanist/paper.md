# Humanist con Paper

Lo común a las tres skills de Paper: `humanist-paper-screen`, `humanist-paper-component` y `humanist-paper-to-code`. Si no usas Paper, no lo necesitas.

Hace falta el servidor MCP de Paper. Si no responde, para y pide a la persona que lo conecte. Antes de nada, lee la guía general que da el
propio servidor.

## Pocas llamadas

Cada llamada gasta tokens. Haz el mismo trabajo con las menos posibles:

- **Lee una vez y a la vez.** Lanza juntas las lecturas que no dependen entre sí. Pide solo los grupos de tokens que uses y no repitas lo que
  ya tienes.
- **Relee solo lo que vas a tocar.** La persona puede haber cambiado el lienzo a mano: antes de editar o de pasar a código algo dibujado en un
  mensaje anterior, léelo otra vez con `get_jsx`. Solo esa pantalla o sección, y no si la acabas de dibujar.
- **Haz una sola captura, al terminar,** aunque la guía de Paper pida una por sección. Corrige juntos todos los fallos que veas y captura de nuevo
  solo lo corregido. Si sale en negro, no la repitas: comprueba las medidas con `get_tree_summary` y di que no has podido verla.
- **Si Paper avisa de que llegó a su límite de llamadas, para.** Di qué quedó hecho, qué falta y qué no has podido comprobar.

## Al crear o cambiar algo en Paper

- **Valores:** pide `list_tokens` con `values: true` en todos los grupos que uses. Devuelve el nombre de cada token, y los colores y las sombras en light y dark. Usa los de light, salvo que te
  pidan dark. No escribas ningún valor que no venga de ahí.
- **Tokens del archivo:** `get_basic_info` ya los da con su valor. Si faltan, créalos todos en una llamada, con el nombre que da
  `list_tokens` (`--background-surface`, `--spacing-4`), no con el de la clase (`bg-surface`): solo los que uses, y aplícalos con `var()`,
  también en `gap`, `padding` y el radio. Lo que Paper no admite como token, como las
  sombras, va con su valor. Si uno que ya está tiene un valor distinto al de Humanist, no lo cambies: di cuál es y pregunta, porque afecta a
  todo lo que lo usa. Un token cambiado en Paper tampoco cambia el código: es una propuesta.
