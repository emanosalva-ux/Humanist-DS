# Changelog

Los cambios relevantes de Humanist, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **El sistema se llama Humanist,** sin «DS», y el paquete pasa de `humanist-ds` a `humanist`. En la app hay que cambiar:
  - **Paquete:** `npm uninstall humanist-ds` e instalar de nuevo como explica Getting started.
  - **Importaciones:** `humanist-ds` → `humanist`, en el CSS y en el código (`humanist/components`).
  - **Servidor MCP:** su nombre y su ruta, `node_modules/humanist/mcp/server.js`.
  - **Skill:** borra `.claude/skills/humanist-ds` y copia la carpeta nueva, `humanist`.
- **Modo:** sin `data-theme`, la app sigue la preferencia del sistema; antes se veía siempre en light. Si tu app aún no está lista para dark, pon `data-theme="light"` en `<html>`. El atributo ya no funciona en un contenedor: el modo es de toda la página.
- **Clases que dejan de existir:** `leading-tight` y las demás con nombre, `blur-*`, `backdrop-blur-*`, `drop-shadow-*`, `inset-shadow-*`, `text-shadow-*`, `perspective-*`, `font-serif`, `animate-pulse`, `animate-ping` y `animate-bounce`. Eran de Tailwind, no de Humanist. Búscalas en tu app: no dan error, el estilo deja de aplicarse. `animate-spin` se mantiene para la carga.
- **`npx humanist-check`:** comando nuevo que busca en tu app las clases que no son de Humanist y dice cuál usar. Los agentes de IA tienen lo mismo en la herramienta `check_classes`.
- **AI agents:** se instala pegando un mensaje en el chat del agente, y hay instrucciones para Codex. Se quita la sección de ejemplos.
- **Skill y servidor MCP:** la skill también sirve para diseñar en Paper. `list_tokens` devuelve los colores y las sombras de cada modo con `values: true`, solo para herramientas que no admiten clases.
- **Mantenimiento:** las reglas de componentes pasan a `docs/componentes.md` y se trabaja con la skill `design-handoff`, en lugar de los agentes `componentes` y `revisor`. El agente `tokens` se llama `token-master`.
- **Welcome y Getting started:** Welcome explica qué es Humanist y ya no lleva imagen. Getting started trata solo de usarlo en una app, con la instalación de `lucide-react`; cómo ejecutar la documentación pasa a `docs/README.md`.
- **Documentación interna:** nueva carpeta `docs/` en el repositorio, para quien mantiene el sistema, con tokens, componentes, gobierno, decisiones, publicación, adopción y mantenimiento. No cambia nada en las apps.
- **Tokens en JSON:** `radius.full` y `sizing.full` pasan a ser de tipo `number` con valor `1`, para usar solo tipos del estándar. Las clases y su valor no cambian.
- **Iconos:** `lucide-react` se instala con Humanist (`peerDependency`, versión 1) y su trazo mide siempre 1,5 px, con cualquier tamaño. Si tu app importa el CSS por partes, añade `@import "humanist/icons.css"`. Si usa una versión 0 de `lucide-react`, actualízala.
- **Título `h1`:** pasa de bold a extrabold (800). `text-h1` y `Heading` ya lo traen; ocupa un poco más de ancho.
- **Interletrado:** el espacio entre letras sube del 1 % al 1,5 % en los títulos, del 2 % al 2,5 % en `xs` y del 1 % al 3 % en el texto `font-semibold`, como el de los botones. Ocupan un poco más de ancho: revisa los que van muy justos. `base` y `sm` no cambian.
- **Clase nueva `tracking-wide`:** acompaña siempre a `font-semibold`. `Button` y `Text` ya la llevan; añádela donde uses `font-semibold` a mano. Los demás `tracking-*` de Tailwind dejan de existir.
- **Text:** sus variantes se agrupan en párrafo y botón. `font-semibold` queda solo para los botones: en la columna destacada de una tabla, usa `font-bold`. En Storybook, `weight` muestra solo los pesos del tamaño elegido.
- **Barra lateral:** `Heading`, `Text` y `TextMono` salen de la carpeta Text y van sueltos en Components. Cambia la dirección de sus páginas: actualiza los enlaces que hayas guardado.
- **Link:** componente nuevo para llevar a otra página o a un sitio externo. Toma el tamaño y el peso del texto que lo rodea, y funciona con el router de la app.
- **Reference:** el grupo sale de Storybook. Glossary pasa a la documentación interna, en `docs/glosario.md`, y Equivalences se retira: las clases se buscan en cada página de Foundations o con el servidor MCP.
- **Patterns:** grupo nuevo para explicar cómo se combinan los componentes. Empieza con Skeleton loading, que sale de Guides.
- **Colors:** los colores de los gráficos pasan a ser una sección, Charts. La página Charts color se retira.
- **Button e IconButton:** al lado de un `primary` va siempre un `tertiary`; revisa los «Cancelar» que usen `secondary`. Su página explica cuándo usar `destructive`, y UX writing limita el texto de un botón a cuatro palabras.
- **Accessibility:** pasa a ser la primera página de Foundations y se amplía: para quién es, qué resuelve Humanist y qué le toca a la app, contraste, estructura, errores, imágenes y una lista para revisar una pantalla.
- **Button e IconButton:** todos los tipos muestran un borde en el modo de contraste alto de Windows. Antes, solo `secondary` se reconocía como botón.
- **Colors:** `border-on-color` es claro también en dark. Antes se volvía oscuro y casi no se veía sobre la marca.
- **Layers:** clases nuevas para decidir qué queda encima: `z-sticky`, `z-overlay`, `z-popover`, `z-toast` y `z-tooltip`. Sustituyen a los números, como `z-50`; `humanist-check` avisa de ellos.
- **Hotkeys:** el formato y las reglas quedan decididos. Un atajo de fila vale solo con el foco en ella o con su menú abierto, y siempre se muestra. Exportar pasa de `Ctrl+Enter` a `Shift+E`.
- **Typography:** `tabular-nums` es la norma en columnas de números y en cifras que cambian en vivo.
- **Páginas de componentes:** explican los estados y qué pasa con los textos largos.
- **Reparto de líneas:** `Heading` iguala el largo de sus líneas y `Text` evita que la última quede con una palabra suelta.

## [0.4.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.4.0) · 24 de diciembre de 2026

Primera entrega de las secciones de introducción y de Foundations. Están parcialmente listas: ya se pueden usar, pero aún pueden cambiar.

- **Cambian clases, breakpoints y anchos:** hay que revisarlos en la app. La lista completa está en las [notas de la versión](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.4.0).
- **Foundations:** colores con más diferencia entre ellos, y páginas nuevas de Breakpoints y Charts color.
- **Componentes:** ya se instalan con el paquete Button, IconButton, Heading, Text y TextMono. Necesitan React 19.
- **Agentes de IA:** el servidor MCP incluye los componentes, y hay una skill para diseñar solo con lo que existe.

## [0.3.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.3.1) · 23 de diciembre de 2026

Documentación más breve y ordenada. Las clases no cambian y no hay que tocar nada en la app.

- **Sizing:** sustituye a Widths y reúne los tamaños fijos y los anchos con nombre. Spacing explica solo el espaciado.
- **Welcome y Catalog:** más cortas, y el buscador de Catalog funciona mejor con lectores de pantalla.
- **Tokens en JSON:** el repositorio incluye los tokens en ese formato, con una paleta nueva. Aún no generan las clases.

## [0.3.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.3.0) · 22 de diciembre de 2026

Nombres de color más simples, seis estilos de texto y los primeros componentes: Text, TextMono y Heading, aún fuera del paquete.

- **Cambian las clases de color y de texto:** hay que actualizarlas en la app. La lista completa está en las [notas de la versión](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.3.0).
- **Texto:** los tamaños siguen una sola escala y no cambian en móvil.
- **Documentación:** página nueva Charts; Colors y Typography, más cortas; Layout pasa a llamarse Widths.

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
