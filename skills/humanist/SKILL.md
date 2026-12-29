---
name: humanist
description: Base obligatoria para cualquier tarea de interfaz en una app que tenga `humanist`. Úsala siempre primero, antes de diseñar, programar, cambiar o revisar una pantalla, un componente, un estilo o un texto de interfaz, en código o en Paper, y también para preguntas sobre Humanist. Indica qué otra skill `humanist-…` corresponde a la tarea. No la uses si la tarea no toca la interfaz.
---

# Humanist

Humanist es el sistema de diseño de la app: clases de Tailwind, componentes de React, textos y reglas de uso. Diseñas y programas solo con
lo que ya existe en él. Si falta algo, no lo construyes: lo dices y propones reportarlo.

Aquí está lo común a todas las tareas. Cada tarea tiene además su propia skill.

## Qué skill usar

Elige la de tu tarea y cárgala antes de seguir. Ella dice qué pasos de esta página se hacen.

| Te piden | Skill |
|---|---|
| Definir una funcionalidad o un flujo nuevo, o partir de una historia de usuario | `humanist-ux-flow` |
| Diseñar o cambiar una pantalla en Paper | `humanist-paper-screen` |
| Llevar a Paper un componente que ya existe en el código, o actualizarlo allí | `humanist-paper-component` |
| Programar una pantalla que está diseñada en Paper | `humanist-paper-to-code` |
| Programar o cambiar interfaz sin un diseño en Paper | `humanist-build-screen` |
| Revisar código de interfaz | `humanist-review-code` |

- **Si la tarea tiene varias partes,** haz una cada vez, en el orden de la tabla. Entre una y otra, enseña el resultado y espera el visto bueno.
- **Si es solo una pregunta sobre Humanist,** haz el paso 1 y responde con lo que diga el servidor. No necesitas otra skill.
- **Si la skill que toca no está instalada, para y dilo.** Se copian todas juntas, como explica «3. Copiar las skills» en
  `node_modules/humanist/src/stories/AIAgents.mdx`.

## Solo la interfaz

**Las conexiones con backend no nos corresponden.** No escribas ni cambies llamadas a una API, consultas, autenticación, permisos del servidor ni bases de
datos, en ninguna de estas skills. Si te lo piden, di que lo hace el equipo de backend, haz la parte de interfaz y anota qué datos y acciones necesita.

## 1. Comprueba el servidor MCP

El servidor MCP `humanist` es obligatorio. Comprueba que tienes sus herramientas `list_tokens`, `list_components`,
`list_docs`, `get_doc` y `check_classes`, y llama a `list_tokens` sin argumentos.

**Si no responde o no tienes las herramientas, para.** No sigas de memoria ni leyendo los archivos del paquete, aunque
te lo pidan con prisa. Guía a la persona para conectarlo:

1. Di que el servidor no está conectado y que hace falta para continuar.
2. Comprueba que `humanist` está instalado. Si no lo está, empieza por ahí.
3. Lee «2. Conectar el servidor», en la sección «Instalación manual» de `node_modules/humanist/src/stories/AIAgents.mdx`, el único archivo del paquete que
   puedes leer sin el servidor, y enseña el bloque que corresponde a su herramienta y en qué archivo va.
4. Ofrece escribir ese archivo tú. Hazlo solo si la persona acepta.
5. Pide que reinicie la sesión y apruebe el servidor. Al volver, empieza de nuevo por este paso.

## 2. Haz el inventario

Lee antes, con `get_doc`, las reglas de cada parte del sistema: `foundations-introduction`, `components-introduction`,
`patterns-introduction` y `guides-introduction`.

Divide lo que te piden en piezas (campo, tabla, modal, botón, título, etiqueta de estado…) y busca cada una:

- **Componentes:** mira cuáles hay con `list_components` y lee con `get_doc` la página de cada uno que vayas a usar.
- **Patrones:** mira en `list_docs` si hay uno para cada situación de la pantalla, como la carga.
- **Estilos:** busca cada clase por su función con `list_tokens`.

Marca cada pieza como «existe» o «falta». Las cajas que solo ordenan contenido (`div`, `section`, `main`) no cuentan
como piezas.

## 3. Si falta algo, para

Un componente que no existe es una carencia, aunque puedas hacerlo con HTML y clases del sistema. No lo construyas, no
lo sustituyas por otro parecido y no uses una solución del navegador como `window.confirm`.

Vale para diseñar en Paper y para programar. **Basta con que falte una pieza para parar.** Tu respuesta termina aquí: no crees ni cambies
archivos, no dibujes, no dejes huecos y no hagas la parte posible por tu cuenta. Avisar al final, con el trabajo ya hecho, no sirve. Cuenta también lo que exige
una acción: eliminar necesita una confirmación, y editar o agregar, un formulario, salvo que solo te pidan el botón.

Lee `get_doc` con `id: "contributing"` y responde a la persona, sin escribir código ni dibujar todavía:

1. Una tabla con cada pieza y si existe o falta.
2. Una propuesta de reporte por cada carencia, redactada como pide esa página, para que la persona la revise y la envíe.
3. Qué parte se puede hacer ya con lo que existe.
4. Una pregunta: si haces esa parte, si esperas o si prefiere un atajo temporal. Di que el atajo no es lo recomendado.

## 4. Lee las reglas de lo que vas a usar

`list_tokens` dice qué clases hay; la página dice cuándo usarlas. Lee con `get_doc` (`id` de `list_docs`):

- Siempre: `foundations-accessibility`, `guides-ux-writing`, `guides-terminology` y `foundations-copy`.
- La página de Foundations de cada grupo de clases que uses: colores, radio, tamaños, sombras…

## 5. Textos e iconos

- **Si el texto que necesitas está en `foundations-copy`, usa ese.** Busca por lo que significa y no por la palabra, porque el que te piden puede
  estar con otro nombre.
- **Si la persona usa una palabra que Terminology cambia por otra,** escribe la de Terminology y dilo al terminar.
- **Los textos de los ejemplos de una página son solo ejemplos.** No los copies como si fueran ciertos en tu pantalla, ni añadas ayudas (`info`) o
  datos que nadie te pidió. Si te piden una explicación clínica, escríbela y di al terminar que alguien del área la revise.
- **Los iconos son los de Lucide,** sin cambiar su trazo. Pon uno solo si es exacto para la acción; si dudas, o si el diseño no lo lleva, no
  pongas ninguno.

## 6. Estados de una pantalla

Una pantalla también carga, puede llegar vacía y puede fallar. Para cada estado distinto del normal, busca en `list_docs` una página de `Patterns/` que lo cubra y léela.

- **Si hay un patrón, úsalo.** No lo dibujes en Paper ni lo describas otra vez: basta con nombrarlo. Al programar se añade siempre, aunque el diseño no lo enseñe.
  Si el patrón nombra un componente que no existe, es una carencia: vale el paso 3.
- **Si no hay un patrón, para.** Bloquea la pantalla: no la dibujes ni la programes, y no resuelvas el estado solo para ella, aunque los componentes basten o haya un texto en
  Copy. Reúne todos los estados sin patrón y pide a la persona que los reporte. Redacta tú cada reporte:
  - **A diseño,** si se sabe qué pasa, pero no cómo se muestra. Es un patrón que falta en Humanist: usa el formato del paso 3.
  - **A los analistas,** si las historias no dicen qué pasa o si puede ocurrir. Va en un reporte de preguntas de su épica, como explica `humanist-ux-flow`.
- **Sigue cuando haya respuesta:** el patrón ya existe, los analistas confirman que ese estado no ocurre, o la persona te dice que no se cubre por ahora. No propongas tú esto
  último.
- **Si existe `docs/ux/<funcionalidad>.md`,** anota en él cómo queda cada estado y no vuelvas a preguntar por lo que ya está resuelto.

## Al terminar

Di qué has usado, qué falta por reportar, qué no has podido comprobar y qué skill puede seguir.
