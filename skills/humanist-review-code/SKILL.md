---
name: humanist-review-code
description: Revisa si el código de interfaz usa bien Humanist, con comprobaciones automáticas y con criterio. Úsala al terminar de programar una pantalla, antes de un pull request, y cuando pidan revisar, auditar o comprobar clases, componentes, estados, textos o accesibilidad en el código. No la uses para revisar un diseño en Paper ni la lógica que no es de interfaz.
---

# Revisar el código

Antes, carga la skill `humanist` y haz su paso 1. Los demás pasos no hacen falta para revisar.

No revises ni cambies las conexiones con backend. Revisa solo lo que te piden: los archivos que nombren, lo que acabas de escribir o los cambios de la rama respecto a la principal.

## 1. Comprobaciones automáticas

Son los linters: encuentran errores exactos. Ejecútalos primero.

1. `npx humanist-check` con los archivos o carpetas que revisas: busca clases que no son de Humanist. Si no puedes ejecutar comandos, usa
   `check_classes` con el código.
2. Los de la app que haya en su `package.json`: `lint`, `typecheck` y tests. No instales ninguno nuevo.

Que pasen no quiere decir que el código esté bien: no ven si una clase es la adecuada ni si falta un estado.

## 2. Revisión con criterio

Lee con `get_doc` la página de cada componente que use el código, `foundations-accessibility`, `guides-ux-writing`, `guides-terminology` y
`foundations-copy`. Después, repasa:

- [ ] Cada clase es la adecuada para su función según `list_tokens`: que exista no quiere decir que sea la correcta.
- [ ] No queda ningún `<button>`, `<a>`, `<h1>`–`<h6>` ni texto suelto que debiera ser un componente.
- [ ] Ningún componente tiene cambiados el color o el tamaño con `className`.
- [ ] Se cumple lo que Usage, States and interactions y Accessibility de cada componente dejan en manos de la app: a dónde va el foco al quitar algo, qué se
      ve mientras una acción tarda, qué pasa si falla.
- [ ] Están los estados que la pantalla puede tener: los que cubre un patrón lo siguen completo, y ninguno está resuelto solo para esta pantalla. Los que faltan
      están reportados o la persona decidió no cubrirlos.
- [ ] Se cumplen los criterios de `docs/ux/<funcionalidad>.md`, si existe.
- [ ] Ninguna pieza que falta en Humanist está construida o simulada sin que la persona lo aprobara.
- [ ] Una pantalla nueva recibe los datos y las acciones por props, y el cambio no añade ni modifica conexiones con backend.
- [ ] Los textos coinciden con UX writing, Terminology y Copy.

## 3. Qué haces con lo que encuentras

- **Si el código lo acabas de escribir tú,** corrígelo y repite las comprobaciones hasta que pasen.
- **Si te pidieron una revisión,** no cambies nada. Responde con una tabla, de más a menos grave: archivo y línea, qué falla, qué regla lo dice y cómo se
  arregla. Pregunta después si lo corriges.
- **Si no hay fallos,** dilo, sin buscar otros para rellenar.

Di siempre qué comprobaciones ejecutaste, su resultado y qué no pudiste comprobar.
