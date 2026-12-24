---
name: humanist-ds
description: Proceso obligatorio para diseñar interfaces con Humanist DS usando solo sus clases y componentes. Úsala antes de diseñar, programar, cambiar o revisar cualquier pantalla, componente, estilo o texto de interfaz en una app que tenga `humanist-ds`.
---

# Humanist DS

Diseñas solo con lo que ya existe en Humanist DS: sus clases y sus componentes. Si falta algo, no lo construyes: lo
dices y propones reportarlo.

Sigue los pasos en orden. No escribas código de interfaz antes del paso 5.

## 1. Comprueba el servidor MCP

El servidor MCP `humanist-ds` es obligatorio. Comprueba que tienes sus herramientas `list_tokens`, `list_components`,
`list_docs` y `get_doc`, y llama a `list_tokens` sin argumentos.

**Si no responde o no tienes las herramientas, para.** No sigas de memoria ni leyendo los archivos del paquete, aunque
te lo pidan con prisa. Guía a la persona para conectarlo:

1. Di que el servidor no está conectado y que hace falta para continuar.
2. Comprueba que `humanist-ds` está instalado. Si no lo está, empieza por ahí.
3. Lee la sección «Instalación» de `node_modules/humanist-ds/src/stories/AIAgents.mdx`, el único archivo del paquete que
   puedes leer sin el servidor, y enseña el bloque que corresponde a su herramienta y en qué archivo va.
4. Ofrece escribir ese archivo tú. Hazlo solo si la persona acepta.
5. Pide que reinicie la sesión y apruebe el servidor. Al volver, empieza de nuevo por este paso.

## 2. Haz el inventario

Divide lo que te piden en piezas (campo, tabla, modal, botón, título, etiqueta de estado…) y busca cada una:

- **Componentes:** mira cuáles hay con `list_components` y lee con `get_doc` la página de cada uno que vayas a usar.
- **Estilos:** busca cada clase por su función con `list_tokens`.

Marca cada pieza como «existe» o «falta». Las cajas que solo ordenan contenido (`div`, `section`, `main`) no cuentan
como piezas.

## 3. Si falta algo, para

Un componente que no existe es una carencia, aunque puedas hacerlo con HTML y clases del sistema. No lo construyas, no
lo sustituyas por otro parecido y no uses una solución del navegador como `window.confirm`.

**Basta con que falte una pieza para parar.** Tu respuesta termina aquí: no crees ni cambies archivos, no dejes huecos y no
hagas la parte posible por tu cuenta. Avisar al final, con el código ya escrito, no sirve. Cuenta también lo que exige
una acción: eliminar necesita una confirmación, y editar o agregar, un formulario, salvo que solo te pidan el botón.

Lee `get_doc` con `id: "contributing"` y responde a la persona, sin escribir código todavía:

1. Una tabla con cada pieza y si existe o falta.
2. Una propuesta de reporte por cada carencia, redactada como pide esa página, para que la persona la revise y la envíe.
3. Qué parte se puede hacer ya con lo que existe.
4. Una pregunta: si haces esa parte, si esperas o si prefiere un atajo temporal. Di que el atajo no es lo recomendado.

## 4. Lee las reglas de lo que vas a usar

`list_tokens` dice qué clases hay; la página dice cuándo usarlas. Lee con `get_doc` (`id` de `list_docs`):

- Siempre: `foundations-accessibility`, `guides-ux-writing`, `guides-terminology` y `guides-recurring-copy`.
- La página de Foundations de cada grupo de clases que uses: colores, radio, tamaños, sombras…

## 5. Escribe

- **Si hay un componente, úsalo.** Un botón es `Button` o `IconButton`; un título, `Heading`; un texto, `Text`. No los
  rehagas con HTML ni les cambies el color o el tamaño con `className`.
- **Los componentes se importan de `humanist-ds/components`.** `humanist-ds` a secas es el CSS.
- **Usa solo clases que hayas visto en una respuesta del servidor.** Los números de Tailwind que conoces pueden no
  existir aquí o medir otra cosa, y una clase que no existe no da error: simplemente no hace nada.

## 6. Comprueba el código antes de entregarlo

Repasa el código que has escrito y corrige lo que no cumpla:

- [ ] Cada clase de color, medida, texto, radio y sombra aparece en una respuesta de `list_tokens`. Busca de una en una
      las que tengas dudas, sobre todo las de alto, ancho y espaciado.
- [ ] No queda ningún `<button>`, `<h1>`–`<h6>` ni texto suelto que debiera ser un componente.
- [ ] No has construido ni simulado ninguna pieza que faltaba sin que la persona lo aprobara.
- [ ] Los textos coinciden con UX writing, Terminology y Recurring copy.

Al terminar, di qué has usado, qué falta por reportar y qué no has podido comprobar.
