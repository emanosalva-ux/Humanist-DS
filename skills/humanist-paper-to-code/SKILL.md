---
name: humanist-paper-to-code
description: Lleva una pantalla diseñada en Paper al código de la app, con los componentes y las clases de Humanist. Úsala cuando pidan programar, implementar, exportar o pasar a código un diseño de Paper, o igualar el código a un diseño de Paper que cambió. No la uses si no hay un diseño en Paper (`humanist-build-screen`).
---

# De Paper a código

Antes, carga `humanist` y lee su `paper.md`; después, carga `humanist-build-screen`. Haz los pasos de las dos, con lo que se añade aquí. El inventario
(paso 2 de `humanist`) sale del diseño: léelo con `get_jsx`.

Lo que exporta Paper es la referencia de cómo se ve, no el código que se entrega.

- **Cada token, a su clase.** Busca el nombre del token con `list_tokens`: `var(--background-surface)` es `bg-surface`. En el código no queda
  ningún `var(--…)`, ni en `style` ni dentro de una clase (`bg-(--background-surface)`).
- **Cada medida, a su paso de la escala.** `gap: 24px` es `gap-6`. El tamaño, el peso y el interletrado de un texto los pone el componente.
- **Cada instancia, a su componente,** con las mismas props. `state` no pasa al código: esos estados los pone el componente. El icono se importa de
  `lucide-react`, sin ponerle color ni trazo: `iconLeft="Printer"` es `iconLeft={<Printer />}`, y `<Icon icon="Printer" />` es `<Icon icon={<Printer />} />`, con el mismo `size` y `foreground`. Si es
  un SVG suelto, su nombre es el de la capa.
- **Cada capa suelta con nombre de componente, a ese componente.** Si una capa no tiene nombre pero es un botón, un título, un enlace o un texto, usa
  también el componente. Elige sus props por lo que se ve y por su página.
- **Un valor que no es de Humanist es una carencia,** aunque se parezca a uno que sí existe. No lo cambies por el más cercano por tu cuenta:
  para, como en el paso 3 de `humanist`, y di qué capa es, qué valor lleva y qué clase propones.
- **Si el diseño no cumple una regla,** sigue la regla y di qué cambiaste respecto al diseño y por qué.

**Los estados que no están en el diseño también se programan.** Súmalos con «Reúne los estados», de `humanist-build-screen`: los que cubre un patrón, sin preguntar; si alguno no tiene
patrón, para antes de escribir código y pide que se reporte.
