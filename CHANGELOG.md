# Changelog

Los cambios relevantes de Humanist DS, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **Tablas de la documentación:** todas comparten un solo diseño, también la de Props: marco de esquinas rectas, cabecera `bg-surface` y una línea entre filas. Vive en `.storybook/docs.css`.
- **Text y Heading:** los dos primeros componentes. `Text` elige tamaño, peso y color solo entre las combinaciones del sistema; `Heading` separa el estilo del título (`type`) de su etiqueta HTML (`as`). Los dos cortan el texto con `maxLines` y, si se corta, muestran el texto completo al pasar el mouse. Tienen su propio grupo, Text, en la barra lateral y salen en Catalog. Aún no se publican en el paquete.
- **Typography:** página reorganizada en Fonts, Type styles, Usage y Related components, con todos los estilos en una tabla: la muestra, su clase y su tamaño. Reglas nuevas: destacar con el peso y no con otro tamaño, y no cortar datos clínicos críticos.
- **Páginas de Text y Heading:** secciones Usage, Variants, Do's and don'ts y Related components.
- **Vistas previas de la documentación:** los títulos dentro de una vista previa usan su propio estilo, y el marco y la tabla de Props se leen en dark.
- **Accessibility:** corrige que la revisión de accesibilidad de las stories ya es bloqueante.
- **Código en línea de la documentación:** el badge usa el interlineado de `text-xs` y ya no crece con el del párrafo.
- **Welcome:** abre con un banner de 280 px de alto y del ancho de la página (`.page-banner` en `.storybook/docs.css`). Las imágenes de la documentación viven en `.storybook/public/images/`.
- **Barra lateral, componentes:** la flecha que abre las stories de un componente se ve siempre, no solo al pasar el mouse.
- **Barra lateral, carpetas:** todas empiezan cerradas; se abre sola la de la página que se visita. Hay un hueco entre las páginas de la raíz y la primera carpeta, y el mismo hueco antes de la carpeta que sigue a una carpeta abierta (parche en `patches/`).
- **Cabecera y footer en todas las páginas:** cada página abre con su título y una descripción de una o dos frases (`PageHeader`) y cierra con un footer (`PageFooter`) sobre `bg-surface`, de borde a borde: ¿Falta algo? y Relacionadas a la izquierda, y las tarjetas Siguiente y GitHub a la derecha. La descripción es un párrafo normal. El orden de las páginas vive en `src/docs/pages.ts`, que también ordena la barra lateral. El servidor MCP muestra la cabecera como título y las relacionadas como enlaces.
- **UX writing:** la guía de textos de la interfaz (antes Guides/Writing) cambia de nombre y suma la base que guía las reglas: los principios Acompañar y Avistar, Personality, Voice, Tone y Golden rules, escritos a partir de las reglas que ya existían. La terminología y los copys recurrentes pasan a páginas propias (Terminology y Recurring copy), y salen las secciones Do / Don't y Tokens relacionados, que repetían reglas. «Voz y tono» pasa a esas secciones y las reglas de uso se renumeran. Voice y Tone entran en el Glossary.
- **Texto de la documentación:** los párrafos y las listas de las páginas usan `text-base` (16 px) en vez de los 14 px de Storybook.
- **Getting started:** sin la nota «Por qué GitHub y no npm».
- **Barra lateral de la documentación:** sin iconos. Los ítems usan `text-action-primary` en reposo, `bg-action-secondary-hover` al pasar el mouse y, el seleccionado, solo `text-action-default` en semibold, sin fondo. Los grupos (Foundations, Guides…) se ven igual que sus hijos, con el texto un paso más grande (`text-base`), igual que las páginas de la raíz. El botón «…» de cada fila es un control secondary de 24 px: sin fondo en reposo y `bg-action-secondary-hover` al pasar el mouse, el mismo hover de las filas. Filas y botón «…» con `radius-2xs`. Las filas miden 32 px (Storybook las fija en 28; se cambia con un parche en `patches/` que aplica `npm install`) y llevan `spacing-4` de padding a los lados. Sin línea de jerarquía. Entre el fondo de dos filas hay `spacing-1`, y el hueco sobre cada sección queda fuera del fondo; y entre el buscador y la primera página, 32 px.
- **Changelog:** pasa al nivel de Welcome. El texto vive en `CHANGELOG.md`, en la raíz del repositorio, y la página lo muestra; cada versión enlaza a sus notas en GitHub Releases, que `/release` crea al publicar.
- **Contributing:** página nueva al nivel de Welcome. Explica cómo reportar lo que falta en vez de esquivarlo, cómo proponer un cambio, qué comprobar antes de un pull request y qué hace distinto un agente de IA: ante una carencia, para y pregunta. El repositorio suma un `CONTRIBUTING.md` que enlaza a ella. AI agents y el servidor MCP remiten a esta página.
- **Catalog:** página nueva después de Getting started, con un buscador de componentes por nombre o por uso. Cada componente sale solo, desde sus stories: nombre, descripción y vista previa. La tarjeta Components de Welcome lleva a ella.
- **AI agents:** página nueva y servidor MCP dentro del paquete (`mcp/server.js`). Un agente de IA puede buscar tokens por su función (`list_tokens`) y leer las páginas de la documentación en Markdown (`get_doc`), siempre de la versión instalada en la app. El paquete incluye ahora las páginas `.mdx`.
- **Tipografía:** `text-h3` (16/24 px, bold), título de subsección; no cambia en Mobile. `font-mono` con JetBrains Mono, solo en regular, para identificadores y códigos. La app recibe la fuente como dependencia nueva.
- **Modo dark:** `border-action-primary-hover` pasa a un tono más claro para que se vea sobre la página.
- **Welcome:** la portada (antes Getting started/Introduction) pasa a la raíz y su índice se divide en Foundations, Components y Patterns. Cada sección es una tarjeta que lleva a su primera página, y se añade la sección Team. Se quita la mención a una guía de modo dark que no existe.
- **Getting started:** Installation y Quick start se unen en una sola página en la raíz.
- **Changelog:** sale la sección Versiones. La regla para elegir el número de versión pasa al skill `release`.
- **Sidebar:** toma los colores, la fuente y los radios de `theme.css`, cambia a light o dark con el selector de modo y muestra el logo de Humanist · Green Apps. Su fondo es el de la página.
- **Documentación:** más espacio sobre los títulos de sección (36 px) y los bloques de código se ven siempre en dark.
- **Colors:** cada clase muestra para qué se usa: la muestra a la izquierda y la clase (como código en línea) y su uso a la derecha. Las muestras siguen el modo elegido en la barra de Storybook. La introducción explica para qué sirve el color en salud; se quita la tabla «Cómo se aplican».
- **Sección Tokens retirada:** las reglas de tokens (capas, nombres, grupos, sufijos y cómo se añade uno) pasan al agente `tokens`. Los nombres de componentes y props pasan al nuevo agente `componentes`. Salen Overview, Color tokens, Scale, Naming, Editor y Guides/How to add a token. Los tokens y las clases no cambian.
- **Equivalences:** pasa a Reference.
- **Light and dark mode:** cómo se activa pasa a Getting started › Modo.
- **Language retirada:** la regla de idioma de la documentación pasa a `CLAUDE.md`.
- **Código en la documentación:** todo el código, en línea y en bloque, usa la mono del sistema (JetBrains Mono) en lugar de la de Storybook.
- **Títulos de la documentación:** sin la línea divisora debajo y con más peso: pasan de bold (700) a extrabold (800).
- **Radios:** nuevo radio de 6 px para badges y etiquetas pequeñas de texto. `rounded-xs` pasa de 4 a 6 px; el radio de 4 px ahora es `rounded-2xs`. Si usabas `rounded-xs` y quieres conservar los 4 px, cámbialo a `rounded-2xs`.

## [0.1.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.1.1) · 19 de diciembre de 2026

Solo documentación: los tokens y las clases no cambian. Reemplaza a la 0.1.0, que se retira.

- **El código es la única fuente de verdad** de nombres, tokens y reglas.
- **Naming:** los componentes se nombran en PascalCase, sin espacios, barras ni prefijos. La página queda en tres partes (componentes, props y tokens) e incluye las capas de los tokens.
- **Tokens/Overview:** pasa a ser un índice práctico para usar, cambiar y crear tokens.
- **Hotkeys:** las decisiones por tomar pasan a `PENDIENTES.md`.
- **Tests:** el de primitivos funciona también en Windows.

## 0.1.0 · 19 de diciembre de 2026

Primera versión instalable.

- **Distribución:** se instala desde GitHub con el tag de la versión (`npm install github:emanosalva-ux/Humanist-DS#<tag>`) y se importa con `@import "humanist-ds"`. La fuente llega como dependencia y `--font-sans` pasa a `"Manrope Variable"`.
- **Carga:** `background-loading` y `background-loading-highlight`, el rol de los estados de carga (base y franja de brillo, más clara en ambos modos).
- **Skeleton loading:** guía con las reglas de uso, comportamiento (retardo de 300 ms, mínimo visible de 500 ms), forma, motion y accesibilidad, y la especificación para construir el componente. El componente se construirá en la fase de componentes.
- **Tests de accesibilidad de las stories** en modo `error`.
- **Sin component tokens:** lo propio de un componente se resuelve dentro de él con la escala y los semantic tokens (ver Naming).
- **Escala primitiva:** `scale` (0 a 1440 px) y `alpha` (0 a 100) como capa base de medidas y opacidad.
- **Espaciado cerrado:** 17 pasos, de 2 a 96 px, con la numeración de Tailwind.
- **Nombres de Tailwind:** `shadow-xs` a `shadow-lg`, `ease-out` y `ease-in`, `text-base`, `rounded-full`.
- **Layout en dos marcos:** página (`content-*`, `sidebar*`) y overlays (`overlay-*`, `max-h-overlay`).
- **Tipografía:** solo los tamaños que tienen estilo (`xs`, `sm`, `base`, `lg`, `h1`, `h2`); Mobile usa los mismos pesos que Desktop.
- **Contraste:** `foreground-placeholder` a neutral-600, `on-color-caption` a neutral-200; los fondos translúcidos de acento pasan a `chart-*-alpha`.
- **Iconografía:** sin token de trazo; los iconos usan el grosor por defecto de Lucide.
- **Editor de tokens:** Tokens/Editor reasigna los tokens semánticos de color a otro tono de la paleta, con contraste en vivo, y escribe `theme.css` (solo en `npm run storybook`).
- **Documentación:** la wiki se reorganiza en Getting started, Foundations, Tokens, Guides y Reference, con los términos clave en inglés.

## 18 de diciembre de 2026

- **Primera versión de los tokens** en `theme.css` (Tailwind v4) y de la documentación en Storybook, con pruebas automáticas de contraste.
- **Guías:** nomenclatura, contenido y tono, y hotkeys.
