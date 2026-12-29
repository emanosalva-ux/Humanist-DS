# Humanist con Paper

Solo para cuando se usa Paper. Completa los pasos de `SKILL.md`; no los sustituye.

## Pocas llamadas

Cada llamada gasta tokens. Haz el mismo trabajo con las menos posibles:

- **Lee una vez y a la vez.** Lanza juntas las lecturas que no dependen entre sí. Pide solo los grupos de tokens que uses y no repitas lo que
  ya tienes.
- **Trabaja por secciones,** una llamada por cada una: cabecera, panel, acciones. Ni la pantalla entera de golpe ni elemento por elemento. Una
  lista va entera, con todas sus filas y sus textos definitivos, en la llamada de su panel.
- **Haz una sola captura, al terminar,** aunque la guía de Paper pida una por sección. Corrige juntos todos los fallos que veas y captura de nuevo
  solo lo corregido. Si sale en negro, no la repitas: comprueba las medidas con `get_tree_summary` y di que no has podido verla.
- **Relee solo lo que vas a tocar.** La persona puede haber cambiado el lienzo a mano: antes de editar o de pasar a código algo dibujado en un
  mensaje anterior, léelo otra vez con `get_jsx`. Solo esa pantalla o sección, y no si la acabas de dibujar.
- **Si Paper avisa de que llegó a su límite de llamadas, para.** Di qué quedó hecho, qué falta y qué no has podido comprobar.

## Diseñar en Paper

En Paper se diseña con **instancias** de los componentes de Humanist. Cada componente del archivo es una versión del código, reescrita para Paper y
enlazada a él. Lee antes las guías de Paper que da su propio servidor MCP: la general y `components/using`. Los pasos 1 a 4 no cambian, y el 5
y el 6 se hacen como dice aquí.

Busca cada pieza en este orden:

1. **Está en el archivo** (`components`, en `get_basic_info`): coloca una instancia y cambia solo sus props. Si le falta una prop o no
   coincide con el código, dilo y pregunta antes de cambiarlo: afecta a todas sus instancias.
2. **Está en Humanist, pero no en el archivo:** tráela, como explica «Traer un componente», y coloca una instancia.
3. **No está en Humanist:** es una carencia. Para, como en el paso 3 de `SKILL.md`.

Con capas sueltas se hacen solo las cajas que ordenan el contenido. Un botón, un título, un texto o un enlace es siempre una instancia.

- **Valores:** pide `list_tokens` con `values: true` en todos los grupos que uses. Devuelve el nombre de cada token, y los colores y las sombras en light y dark. Usa los de light, salvo que te
  pidan dark. No escribas ningún valor que no venga de ahí.
- **Tokens del archivo:** `get_basic_info` ya los da con su valor. Si faltan, créalos todos en una llamada, con el nombre que da
  `list_tokens` (`--background-surface`, `--spacing-4`), no con el de la clase (`bg-surface`): solo los que uses, y aplícalos con `var()`,
  también en `gap`, `padding` y el radio. Lo que Paper no admite como token, como las
  sombras, va con su valor. Si uno que ya está tiene un valor distinto al de Humanist, no lo cambies: di cuál es y pregunta, porque afecta a
  todo lo que lo usa. Un token cambiado en Paper tampoco cambia el código: es una propuesta.
- **Textos:** `Heading`, `Text` y `TextMono`, que ya traen el tamaño, el alto de línea, el peso y el interletrado. Comprueba que Paper tiene
  Manrope y JetBrains Mono.
- **Iconos:** si el archivo tiene el componente `Icon`, úsalo siempre. Lleva todos los de Lucide y se eligen escribiendo su nombre en lucide.dev:
  `<Icon icon="Printer" size="sm" foreground="caption" />`. `sm`, `md` y `lg` miden 16, 20 y 24 px. Dentro de un botón, el nombre va en su prop:
  `iconLeft="Printer"`. El color lo pone el `type` del botón. Un cuadro de puntos avisa de que ese nombre no existe. No leas el código de `Icon`:
  ocupa unos 350 KB.
- **Si el archivo no tiene `Icon`,** dilo: se consigue duplicando un archivo de Paper que ya lo tenga. Mientras tanto, usa el SVG de Lucide, sin redibujarlo
  (en un botón, dentro de su slot de icono, si lo tiene; si no, pregunta),
  con su nombre en la capa (`layer-name="Plus"`). El trazo mide 1,5 px ya dibujado: con el `viewBox` de 24, `strokeWidth` es 2.25 en un icono de
  16 px, 1.8 en uno de 20 y 1.5 en uno de 24. Paper no hereda el color: pon en `stroke` el token del texto que acompaña.

Antes de entregar, haz una captura y repasa: cada valor sale de `list_tokens`, cada pieza es una instancia, cada icono tiene el color de su texto y los textos siguen las guías.

### Traer un componente

Lee antes la guía `components/creating` de Paper.

1. **Lee el original:** su página, con `get_doc`, y sus clases, en `node_modules/humanist/lib/index.js`. Es corto: léelo entero una vez. Saca el valor de
   cada clase de `list_tokens`.
2. **Créalo** con `write_jsx_component`, con el nombre, las props, las opciones y los valores por defecto del código. Trae antes los que lleva
   dentro. El texto de cualquier componente es una instancia de `Text`. Eso vale solo
   en Paper: en el código, un `Button` no lleva un `Text` dentro. Si lleva un icono y el archivo tiene `Icon`, su prop es el nombre (`string`, vacío si no hay
   icono) y dentro va `{iconLeft && <Icon icon={iconLeft} size="md" style={{ color }} />}`, con el tamaño del código y el color de su variante. `style` es solo
   para eso: admite colores que `foreground` no tiene, como el del texto sobre `primary`.
3. **Enlázalo** con `set_component_link`: `exportName` con su nombre, `importSource: "humanist/components"` y la versión instalada.
4. **Compruébalo** en un marco aparte, con una instancia de cada variante y una sola captura. Prueba también a cambiar una prop.

Lo que Paper hace distinto:

- **Los estados** (hover, pressed, focus) no ocurren solos. Añade una prop `state` para enseñarlos, y di en su descripción que solo existe en Paper.
- **Nada se hereda.** Lo que en el código toma de su alrededor, como el tamaño de un `Link` o el color de un icono, aquí se pone a mano.
- **Un token se escribe entero:** `'var(--text-sm)'`. Si lo armas por partes, Paper lo rechaza.
- **Al cambiar una etiqueta por un componente,** no le dejes el `$id` que tenía la etiqueta: las instancias que ya existen se quedarían sin él.

## De Paper a código

Lo que exporta Paper es la referencia de cómo se ve, no el código que se entrega. Los pasos 1 a 6 no cambian, con esto además:

- **Cada token, a su clase.** Busca el nombre del token con `list_tokens`: `var(--background-surface)` es `bg-surface`. En el código no queda
  ningún `var(--…)`, ni en `style` ni dentro de una clase (`bg-(--background-surface)`).
- **Cada medida, a su paso de la escala.** `gap: 24px` es `gap-6`. El tamaño, el peso y el interletrado de un texto los pone el componente.
- **Cada instancia, a su componente,** con las mismas props. `state` no pasa al código: esos estados los pone el componente. El icono se importa de
  `lucide-react`, sin ponerle color ni trazo: `iconLeft="Printer"` es `iconLeft={<Printer />}`, y `<Icon icon="Printer" />` es `<Icon icon={<Printer />} />`, con el mismo `size` y `foreground`. Si es
  un SVG suelto, su nombre es el de la capa.
- **Cada capa suelta con nombre de componente, a ese componente.** Si una capa no tiene nombre pero es un botón, un título, un enlace o un texto, usa
  también el componente. Elige sus props por lo que se ve y por su página.
- **Un valor que no es de Humanist es una carencia,** aunque se parezca a uno que sí existe. No lo cambies por el más cercano por tu cuenta:
  para, como en el paso 3, y di qué capa es, qué valor lleva y qué clase propones.
- **Si el diseño no cumple una regla,** sigue la regla y di qué cambiaste respecto al diseño y por qué.
