# Componentes por construir

Reglas de uso recogidas para los componentes que aún no existen. Son un **punto de partida, no una decisión**: se revisan al
proponer cada componente. Cuando se construye, sus reglas pasan a su página de Storybook y su sección se borra de aquí.

Las que ya están en otra página no se repiten: los textos están en [Recurring copy](../src/stories/guides/RecurringCopy.mdx) y en
[UX writing](../src/stories/guides/UXWriting.mdx), los estados de cada registro en
[Terminology](../src/stories/guides/Terminology.mdx), y el foco en
[Componentes](componentes.md#foco-y-contraste).

- [Qué componente usar](#qué-componente-usar)
- [Avatar](#avatar)
- [Badge](#badge)
- [Campos de formulario](#campos-de-formulario)
- [Charts](#charts)
- [Checkbox y radio button](#checkbox-y-radio-button)
- [Divider](#divider)
- [Empty state](#empty-state)
- [Menú contextual](#menú-contextual)
- [Pagination](#pagination)
- [Search](#search)
- [Segmented button](#segmented-button)
- [Split button](#split-button)
- [Table](#table)
- [Tooltip](#tooltip)

## Qué componente usar

| Hace falta… | Componente |
|---|---|
| Elegir una opción entre pocas (de 2 a 6), todas a la vista | Radio button |
| Elegir varias opciones, una o ninguna | Checkbox |
| Elegir entre muchas opciones, o con poco espacio | Desplegable |
| Activar o desactivar algo al instante | Switch |
| Cambiar entre 2 o 3 vistas del mismo contenido | Segmented button |
| Cambiar entre secciones de contenido extensas | Pestañas |
| Reunir las acciones secundarias de un elemento | Menú contextual |
| Encontrar un elemento escribiendo parte de su nombre | Search |
| Mostrar un estado o una categoría | Badge |
| Decir que no hay nada que mostrar | Empty state |

## Avatar

Identifica a una persona en poco espacio: el responsable de una cita, el autor de una nota o quien tiene la sesión abierta.

- Una o dos iniciales, en mayúscula y sin puntos: "JP".
- El color sale del identificador de la persona, así que es el mismo en todas las pantallas. No se elige a mano.
- No es el único dato: el nombre va al lado o en un tooltip.
- **Grupo:** cuatro círculos como máximo. Con más de cuatro personas, tres avatares y "+N" con las que faltan.
- No es interactivo. Si abre algo, va dentro de un elemento que sí lo sea.
- No indica estados ni categorías: eso es un badge.

## Badge

Marca el estado, la categoría o un dato corto de un registro.

- Una o dos palabras, sin salto de línea. Crece con su texto.
- El mismo estado o categoría lleva el mismo color en todo el producto, y siempre con un texto claro.
- Un dato neutro, como una fecha, va en una versión sin color. Esa versión no se usa para estados.
- No responde al clic. Para una acción, un botón.
- **Filtro aplicado:** es una pieza distinta, con una x que lo quita. Dice el filtro y su valor: "Estado: Vencida".

## Campos de formulario

- Cada campo tiene una etiqueta visible, unida a él con `label` y `htmlFor`. El placeholder no la sustituye.
- La ayuda y el error se unen al campo con `aria-describedby`, y el campo con error lleva `aria-invalid="true"`.
- Lo obligatorio lleva el "\*" visual y además se indica en código (`aria-required`).
- Al enviar con errores, el foco va al primer campo que hay que corregir y no se borra lo que ya estaba escrito.
- No se pide dos veces lo mismo en un proceso (WCAG 3.3.7).
- Los datos de la propia persona llevan `autocomplete` (WCAG 1.3.5). Los de un paciente, no.
- Se puede pegar en todos los campos, también en el de la contraseña (WCAG 3.3.8).

## Charts

- El nombre o el valor va junto a cada serie. Si no cabe, una leyenda y un patrón o una línea discontinua.
- Los datos se dan también en texto: un `aria-label` con el resumen o una tabla.
- Destacar un elemento funciona igual con mouse, teclado y toque.

## Checkbox y radio button

- Las opciones van en vertical, y el grupo lleva una etiqueta que dice qué se elige: "Antecedentes", "Modalidad de la cita".
- El texto de cada opción es breve y sin punto final. Si es largo, ocupa varias líneas.
- Se puede pulsar el control o su texto.
- Una opción deshabilitada conserva su valor.
- **Checkbox sin texto:** solo en tablas, donde la fila da el contexto. Necesita un nombre accesible.
- **Selección parcial:** solo en una casilla que agrupa a otras. No es un tercer valor de respuesta. Al pulsarla, se marcan todas.
- **Opción "Ninguna":** va al final y desmarca las demás.
- **Error:** se muestra con el texto de ayuda del grupo, no cambiando el color de cada control. Vale para los dos.

## Divider

Separa grupos de contenido que comparten superficie, cuando el espacio no basta para que se entienda.

- No va entre cada elemento de una lista: ahí basta el espacio.
- No da énfasis: un grosor mayor no hace más importante una sección.
- Ocupa todo el largo de su contenedor.

## Empty state

Ocupa el lugar del contenido cuando no hay nada que mostrar, y dice por qué.

- El título dice qué pasa, en una línea. La descripción dice qué hacer, sin repetir el título.
- Una sola acción, y solo si la persona puede resolverlo.
- **Sin registros y sin resultados son casos distintos.** Si los filtros no devuelven nada, la acción es "Limpiar filtros".
- No se usa mientras carga (ver [Skeleton loading](../src/stories/patterns/SkeletonLoading.mdx)) ni para un error del sistema.
- Dentro de un contenedor con fondo no añade el suyo.

## Menú contextual

Reúne las acciones secundarias de una fila o una tarjeta.

- La acción principal no va dentro: es un botón visible. En una tabla, **editar** y **ver detalle** son botones de la fila.
- Con una sola opción no hace falta menú: usa el botón.
- Las más usadas van primero. Un separador aparta las de otro tipo, como ir a otro registro.
- Cada opción empieza por un verbo en infinitivo.
- Si una opción cambia entre dos estados, muestra solo la acción posible: "Activar" o "Desactivar".
- El estilo de peligro es para lo que borra o no se puede deshacer, no para desactivar.
- Un atajo se muestra solo si existe (ver [Hotkeys](../src/stories/guides/Hotkeys.mdx)).
- Se cierra al elegir, al pulsar fuera o con `Esc`.

## Pagination

- Va justo debajo de la tabla o el listado que controla.
- Muestra cuatro números como máximo, con la primera y la última página siempre visibles: `1 2 3 … 10`, `1 … 6 … 10`.
- "Anterior" se deshabilita en la primera página y "Siguiente" en la última. No se ocultan.
- El resumen dice qué registros se ven: "91–95 de 95".
- Sin registros no hay paginación: se ve el empty state.
- En pantallas estrechas quedan "Anterior", la página actual y "Siguiente".

**Por decidir:** cuántos registros por página se pueden elegir.

## Search

- Muestra resultados desde el primer carácter.
- `Esc` cierra los resultados sin borrar el texto. El botón de borrar mantiene el foco en el campo.
- Sin resultados lo dice, con el texto de [Recurring copy](../src/stories/guides/RecurringCopy.mdx).
- El placeholder es "Buscar", y puede concretar: "Buscar paciente".
- No es un campo de formulario: no tiene validación.

## Segmented button

- Dos o tres opciones, con textos de una o dos palabras. El texto no se corta.
- Siempre hay una elegida.
- El icono acompaña al texto y no lo sustituye.
- No ejecuta acciones: para eso está `Button`.

## Split button

Una acción principal con un menú de otras parecidas que se usan menos: "Guardar" y "Guardar como borrador".

- La parte izquierda ejecuta la acción principal y la flecha abre el menú.

## Table

Para listados que se consultan, se buscan, se filtran o se ordenan. Para pocos datos de un solo registro, una card.

### Estructura

- Una sola por pantalla, siempre con un título en plural que dice qué se lista.
- De arriba abajo: título, búsqueda y acciones, filtros aplicados, tabla y paginación.
- El encabezado de una columna es un sustantivo corto. Se entiende sin contexto, porque también da nombre a su filtro.
- Si no hay resultados, los filtros siguen a la vista para poder quitarlos.

### Qué columnas lleva

Entre 3 y 12, contando la de selección y la de acciones. El máximo no obliga: van solo los datos que hacen falta para la tarea,
en este orden de prioridad.

1. La selección, si los registros se pueden exportar o hay acciones para varios a la vez.
2. El nombre o la descripción corta que identifica el registro.
3. Su estado, con un badge.
4. Los datos para reconocer, comparar, ordenar o filtrar registros sin abrirlos.
5. Las acciones, al final.

Lo demás va en la **pantalla de detalle**: textos largos, datos que casi siempre están vacíos, los que se repiten en todas las filas
y los que solo importan al consultar un registro.

Si la tabla no cabe, se desplaza en horizontal. No se quitan ni se estrechan columnas para evitarlo. El ancho del contenido según las
columnas está en [Sizing](../src/stories/foundations/Sizing.mdx).

### Selección y exportación

- Al entrar no hay nada seleccionado.
- La casilla de la cabecera queda en selección parcial con alguna fila marcada, y marcada con todas.
- El botón de exportar aparece al seleccionar y dice cuántos registros son.

**Por decidir:** si marcar la cabecera selecciona solo la página o todo el listado. De eso depende qué dice el botón.

### Acciones de cada fila

- En orden: ver detalle, editar y más opciones.
- Una columna lleva solo botones con icono o solo botones con texto, no los dos.

## Tooltip

- Cada `IconButton` lleva uno con su nombre, porque el icono solo no siempre se entiende.
- Muestra el nombre completo de un avatar.
