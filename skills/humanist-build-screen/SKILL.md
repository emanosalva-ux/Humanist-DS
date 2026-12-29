---
name: humanist-build-screen
description: Programa interfaz en React con los componentes y las clases de Humanist. Úsala cuando pidan crear, cambiar o corregir en el código una pantalla, una vista, un formulario, un estilo o un texto de interfaz sin un diseño en Paper, por ejemplo desde una descripción, una captura o un archivo de `docs/ux/`. Si el diseño está en Paper, empieza por `humanist-paper-to-code`. No la uses solo para revisar código (`humanist-review-code`).
---

# Programar una pantalla

Antes, carga la skill `humanist` y haz sus pasos 1 a 4. Los pasos 5 y 6 también valen aquí. No escribas código hasta tenerlos.

## 1. Trabaja en una rama aparte

- Mira en qué rama estás antes de escribir. Si es la principal (`main`, `master` o la que use el repositorio), crea otra, por ejemplo `ui/agendar-cita`.
- **Nunca hagas commit, merge ni push en la rama principal.** Si te lo piden, ofrece un pull request.
- En tu rama, haz commit o push solo si te lo piden.

## 2. Reúne los estados

Una pantalla no es solo su estado normal. Haz la lista de los que puede tener: mientras carga, sin datos, con error, sin permiso y al guardar. Si hay un archivo en
`docs/ux/` para esta funcionalidad, parte de sus estados y criterios.

Resuelve cada uno con el paso 6 de `humanist`:

- **Lo cubre un patrón:** prográmalo siguiendo su página, aunque nadie lo haya pedido ni dibujado.
- **No lo cubre ninguno:** para antes de escribir código y pide que se reporte a diseño o a los analistas.
- **La persona decidió no cubrirlo por ahora:** no lo programes y dilo al entregar.

Si un reporte de preguntas enlazado en ese archivo sigue Pendiente y afecta a lo que vas a programar, dilo y pregunta antes de seguir.

## 3. Deja la pantalla lista para conectar

La conexión con backend la hace otro equipo (ver «Solo la interfaz» en `humanist`). Tu parte termina en las props:

- **La pantalla recibe por props** los datos, el estado (cargando, error, vacío) y las acciones, como `onSave`. Define sus tipos.
- **Los datos de ejemplo son inventados** y van en un archivo aparte, para que se puedan quitar sin tocar la pantalla. No simules una API.
- **Si la pantalla ya está conectada,** no cambies esa conexión. Si tu cambio necesita un dato o una acción que no llega, dilo.

## 4. Escribe

- **Si hay un componente, úsalo.** Un botón es `Button` o `IconButton`; un título, `Heading`; un enlace, `Link`; un texto, `Text`; un icono suelto,
  `Icon`. No los rehagas con HTML ni les cambies el color o el tamaño con `className`.
- **Los componentes se importan de `humanist/components`.** `humanist` a secas es el CSS.
- **Los textos que están en `copy` se importan de `humanist/copy`,** no se escriben a mano.
- **Los iconos se importan de `lucide-react`** y van en `Icon` o en la prop de un componente. No dibujes un SVG ni uses otra librería.
- **Usa solo clases que hayas visto en una respuesta del servidor.** Los números de Tailwind que conoces pueden no
  existir aquí o medir otra cosa, y una clase que no existe no da error: simplemente no hace nada.

## 5. Comprueba antes de entregar

Carga `humanist-review-code`, revisa lo que has escrito y corrige lo que encuentre. No entregues sin hacerlo.
