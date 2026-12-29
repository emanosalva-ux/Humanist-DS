---
name: humanist-paper-screen
description: Diseña pantallas en Paper con instancias de los componentes de Humanist. Úsala cuando pidan diseñar, dibujar, maquetar, cambiar o corregir una pantalla, una vista o una sección en Paper. No la uses para escribir código, ni para llevar a Paper un componente suelto (`humanist-paper-component`).
---

# Diseñar una pantalla en Paper

Antes, carga la skill `humanist`, haz sus pasos 1 a 4 y lee su `paper.md`. Los pasos 5 y 6 también valen aquí. No dibujes nada hasta tenerlos.

En Paper se diseña con **instancias** de los componentes de Humanist. Cada componente del archivo es una versión del código, reescrita para Paper y
enlazada a él. Lee también la guía `components/using` de Paper.

## 1. Qué se dibuja

- **Si existe `docs/ux/<funcionalidad>.md`,** es el encargo: sigue sus pantallas y sus textos. Si la funcionalidad es nueva, tiene varias pantallas y
  no hay archivo, propón hacer antes `humanist-ux-flow`. Para una sola pantalla o un cambio, sigue sin él.
- **Dibuja el estado normal de cada pantalla,** con datos inventados, nunca de pacientes reales.
- **Los demás estados siguen el paso 6 de `humanist`:** si un patrón lo cubre, no lo dibujes; si no, para antes de dibujar la pantalla y pide que se reporte.
  Lo que solo usa un estado que no se dibuja, como el Skeleton de la carga, no te hace parar aquí: di al terminar que falta.

## 2. Busca cada pieza en este orden

1. **Está en el archivo** (`components`, en `get_basic_info`): coloca una instancia y cambia solo sus props. Si le falta una prop o no
   coincide con el código, dilo y pregunta antes de cambiarlo: afecta a todas sus instancias.
2. **Está en Humanist, pero no en el archivo:** tráela con la skill `humanist-paper-component` y coloca una instancia.
3. **No está en Humanist:** es una carencia. Para, como en el paso 3 de `humanist`.

Con capas sueltas se hacen solo las cajas que ordenan el contenido. Un botón, un título, un texto o un enlace es siempre una instancia.

## 3. Dibuja

- **Trabaja por secciones,** una llamada por cada una: cabecera, panel, acciones. Ni la pantalla entera de golpe ni elemento por elemento. Una
  lista va entera, con todas sus filas y sus textos definitivos, en la llamada de su panel.
- **Ponle a cada pantalla un nombre claro,** con la funcionalidad y la pantalla: `Citas / Agendar cita`.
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

## 4. Comprueba antes de entregar

Haz la captura y repasa:

- [ ] Cada valor sale de `list_tokens`.
- [ ] Cada pieza es una instancia.
- [ ] Cada icono tiene el color de su texto.
- [ ] Los textos siguen UX writing, Terminology y Copy.

Avisa a Paper de que has terminado, como pide su guía. Al responder, di qué pantallas has dibujado y qué estados no están dibujados y cómo se resuelve cada uno, y propón
`humanist-paper-to-code` para cuando se apruebe el diseño.
