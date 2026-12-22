# Changelog

Los cambios relevantes de Humanist DS, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **Gestor de tokens:** herramienta interna para crear y editar tokens de color desde cero guardarlos en un JSON y exportarlos a un `theme.css` nuevo (`npm run tokens`). También importa los colores de Humanist y lleva los cambios a su `theme.css`, con revisión previa. Solo funciona en local: no forma parte del paquete ni cambia nada para las apps.
- **Colores, nombres nuevos (rompe las clases actuales):** salen `action`, `accent`, `feedback`, `-solid` y `-small`, y `primary` pasa a `brand`. Sin sufijo es el color fuerte y con `-subtle` el suave. **Atención:** hay que cambiar las clases en una sola pasada. En la app: `bg-accent-green` → `bg-green-subtle` y `bg-accent-green-solid` → `bg-green` (igual en los demás colores y en `feedback`); `bg-action-base-solid` → `bg-brand`; `bg-action-secondary-hover` y `bg-action-primary-hover` → `bg-primary-hover`; `bg-action-*-small-hover` → `bg-secondary-hover`; `text-heading` y `text-action-default` → `text-default`; `text-action-primary` → `text-caption`; `text-accent-on-green` → `text-on-green`; `text-on-color-*` → `text-on-<fondo>`; `border-caption` → `border-subtle`; `border-secondary` → `border-strong`; `border-action-default` y `border-action-secondary` → `border-default`; `chart-primary-*` → `chart-brand-*`. `bg-page-1` → `bg-primary` y `bg-page-2` → `bg-secondary`, que ahora es también el fondo de los controles de 24 px o menos (antes `bg-action-secondary-small`). El fondo suave de marca (`bg-accent-primary`) ya no existe.
- **Charts:** página nueva en Foundations con los colores de los gráficos, que salen de Colors: cómo elegirlos, qué clase usar y dos ejemplos.
- **Estilos de texto (rompe las clases actuales):** de 13 combinaciones quedan 6. Salen `text-lg`, `font-semibold` y el peso medium en `text-sm`; `font-medium` queda solo para `text-xs`. **Atención:** cambiar `font-semibold` y `text-sm font-medium` por `font-bold`, y `text-lg` por `text-h2` si es un título o por `text-base` si no.
- **Escala de texto:** los tamaños siguen una escala minor third (×1,2) desde 14 px, ajustada a múltiplos de 4. `text-h1` y `text-h2` ya no bajan en móvil (antes 22 y 18 px): miden 24 y 20 px en todas las pantallas. El espacio entre letras es 0,01em en todos los estilos y 0,02em en `text-xs`.
- **TextMono:** componente nuevo para identificadores y códigos, en 16 y 14 px. Sustituye a la prop `mono` de `Text`.
- **Typography:** las reglas de uso del texto pasan a la página del componente Text. También sale el aviso sobre instalar las fuentes.
- **Colors:** la página se ordena por dónde se usa cada color (Surfaces, Text, Borders, Interaction y Focus), con el fondo, el texto y el borde juntos. Los colores de estado y de categoría siguen existiendo, pero no se listan en la página. Una línea separa cada sección.
- **Colores, tokens nuevos:** `bg-brand-pressed`, `bg-primary-pressed`, `bg-primary-selected`, `bg-secondary-pressed`, `bg-destructive-pressed`, `text-caption-selected`, `border-default-hover`, `border-warning` y `border-info`.
- **Código dentro de un texto de la documentación:** fondo gris más marcado que el de las tablas.
- **Avisos de la documentación:** fondo `bg-surface` sin borde, con el icono `info`.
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
- **Texto de la documentación:** los párrafos de las páginas usan `text-base` (16 px) en vez de los 14 px de Storybook; las listas siguen en `text-sm` (14 px).
- **Getting started:** sin la nota «Por qué GitHub y no npm».
- **Barra lateral de la documentación:** sin iconos, salvo en las páginas y stories de cada componente. Los ítems usan `text-caption` en reposo, `bg-primary-hover` al pasar el mouse y, el seleccionado, solo `text-default` en bold, sin fondo. Los grupos (Foundations, Guides…) se ven igual que sus hijos, con el texto un paso más grande (`text-base`), igual que las páginas de la raíz. El botón «…» de cada fila es un control secondary de 24 px: sin fondo en reposo y `bg-primary-hover` al pasar el mouse, el mismo hover de las filas. Filas y botón «…» con `radius-2xs`. Las filas miden 32 px (Storybook las fija en 28; se cambia con un parche en `patches/` que aplica `npm install`) y llevan `spacing-4` de padding a los lados. Sin línea de jerarquía. Entre el fondo de dos filas hay `spacing-1`, y el hueco sobre cada sección queda fuera del fondo; y entre el buscador y la primera página, 32 px.
- **Changelog:** pasa al nivel de Welcome. El texto vive en `CHANGELOG.md`, en la raíz del repositorio, y la página lo muestra; cada versión enlaza a sus notas en GitHub Releases, que `/release` crea al publicar.
- **Contributing:** página nueva al nivel de Welcome. Explica cómo reportar lo que falta en vez de esquivarlo, cómo proponer un cambio, qué comprobar antes de un pull request y qué hace distinto un agente de IA: ante una carencia, para y pregunta. El repositorio suma un `CONTRIBUTING.md` que enlaza a ella. AI agents y el servidor MCP remiten a esta página.
- **Catalog:** página nueva después de Getting started, con un buscador de componentes por nombre o por uso. Cada componente sale solo, desde sus stories: nombre, descripción y vista previa. La tarjeta Components de Welcome lleva a ella.
- **AI agents:** página nueva y servidor MCP dentro del paquete (`mcp/server.js`). Un agente de IA puede buscar tokens por su función (`list_tokens`) y leer las páginas de la documentación en Markdown (`get_doc`), siempre de la versión instalada en la app. El paquete incluye ahora las páginas `.mdx`.
- **Tipografía:** `text-h3` (16/24 px, bold), título de subsección; no cambia en Mobile. `font-mono` con JetBrains Mono, solo en regular, para identificadores y códigos. La app recibe la fuente como dependencia nueva.
- **Modo dark:** `border-brand` pasa a un tono más claro para que se vea sobre la página.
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
- **Títulos de la documentación:** sin la línea divisora debajo.
- **Radios:** nuevo radio de 6 px para badges y etiquetas pequeñas de texto. `rounded-xs` pasa de 4 a 6 px; el radio de 4 px ahora es `rounded-2xs`. Si usabas `rounded-xs` y quieres conservar los 4 px, cámbialo a `rounded-2xs`.

## [0.2.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.2.0) · 22 de diciembre de 2026

Reorganiza la documentación y añade UX writing, Terminology y Recurring copy.

- **Nuevo:** `text-h3`, la fuente mono (`font-mono`) y un servidor para que los agentes de IA consulten el sistema.
- **Cambia una clase:** `rounded-xs` pasa de 4 a 6 px. Para conservar los 4 px, usa `rounded-2xs`.

## [0.1.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.1.1) · 19 de diciembre de 2026

Solo documentación: los tokens y las clases no cambian. Aclara que el código es la única fuente de verdad y cómo se nombran los componentes. Reemplaza a la 0.1.0, que se retira.

## 0.1.0 · 19 de diciembre de 2026

Primera versión instalable, desde GitHub y con la fuente incluida.

- **Tokens:** escala de medidas y opacidad, 17 pasos de espaciado, layout, sombras y colores de carga, con los nombres de Tailwind.
- **Documentación:** se reorganiza por secciones y suma la guía Skeleton loading.

## 18 de diciembre de 2026

Primeros tokens en `theme.css` (Tailwind v4) y documentación en Storybook, con pruebas automáticas de contraste.
