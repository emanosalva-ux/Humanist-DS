# Humanist con Paper

Solo para cuando se usa Paper. Completa los pasos de `SKILL.md`; no los sustituye.

## Diseñar en Paper

Paper no entiende las clases ni tiene los componentes de Humanist: se dibujan con sus valores. Lee antes la guía de Paper que da su
propio servidor MCP. Los pasos 1 a 4 no cambian, y el 5 y el 6 se hacen como dice aquí: si falta una pieza en Humanist, tampoco se dibuja aquí sin preguntar.

- **Valores:** pide `list_tokens` con `values: true` en todos los grupos que uses. Devuelve el nombre de cada token, y los colores y las sombras en light y dark. Usa los de light, salvo que te
  pidan dark. No escribas ningún valor que no venga de ahí.
- **Tokens del archivo:** mira si Paper ya tiene los que necesitas. Si faltan, créalos con el nombre que da
  `list_tokens` (`--background-surface`, `--spacing-4`), no con el de la clase (`bg-surface`): solo los que uses, y aplícalos con `var()`,
  también en `gap`, `padding` y el radio. Lo que Paper no admite como token, como las
  sombras, va con su valor.
- **Componentes:** dibuja cada uno igual que en el código. Sus clases están en `node_modules/humanist/lib/index.js`; busca el valor de cada
  una. Pon a la capa el nombre del componente (`Button`), para que se reconozca al pasarlo a código.
- **Letra:** Manrope, y JetBrains Mono para los códigos. Comprueba que Paper las tiene. En código la clase pone sola el tamaño, el alto de
  línea, el peso y el interletrado; aquí escribe los cuatro en cada texto, también `letterSpacing`.
- **Iconos:** el SVG de Lucide, sin redibujarlo, con un trazo de 1,5 px.

Antes de entregar, haz una captura y repasa: cada valor sale de `list_tokens`, ningún texto va sin su `letterSpacing`, cada pieza existe en Humanist y los textos siguen las guías.

## De Paper a código

Lo que exporta Paper es la referencia de cómo se ve, no el código que se entrega. Los pasos 1 a 6 no cambian, con esto además:

- **Cada token, a su clase.** Busca el nombre del token con `list_tokens`: `var(--background-surface)` es `bg-surface`. En el código no queda
  ningún `var(--…)`, ni en `style` ni dentro de una clase (`bg-(--background-surface)`).
- **Cada medida, a su paso de la escala.** `gap: 24px` es `gap-6`. El tamaño, el peso y el interletrado de un texto los pone el componente.
- **Cada capa con nombre de componente, a ese componente.** Si una capa no tiene nombre pero es un botón, un título, un enlace o un texto, usa
  también el componente. Elige sus props por lo que se ve y por su página.
- **Un valor que no es de Humanist es una carencia,** aunque se parezca a uno que sí existe. No lo cambies por el más cercano por tu cuenta:
  para, como en el paso 3, y di qué capa es, qué valor lleva y qué clase propones.
- **Si el diseño no cumple una regla,** sigue la regla y di qué cambiaste respecto al diseño y por qué.
