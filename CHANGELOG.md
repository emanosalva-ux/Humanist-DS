# Changelog

Los cambios relevantes de Humanist DS, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **Documentación:** las barras de las tablas de Spacing y Sizing ya no tienen las esquinas redondeadas. El código dentro de los textos usa un fondo más claro; el oscuro queda solo para cuando va sobre un `surface`.
- **Welcome y Catalog:** quedan más breves, sin los textos de introducción. El buscador de Catalog ahora indica «Buscar por nombre» y tiene una etiqueta para lectores de pantalla.
- **Spacing y Sizing:** Spacing explica solo el espaciado. Widths pasa a llamarse Sizing y reúne en una tabla los tamaños fijos y los anchos con nombre, con su uso. Las tablas muestran el token y los prefijos van en el texto. Las clases no cambian.
- **Tokens en JSON:** la carpeta `tokens/` recoge los primitivos y los colores `background`, `foreground`, `border` y el del foco, con un archivo por tema y la paleta en OKLCH, y las medidas `spacing`, `sizing`, `radius` y `border-width`, las sombras, el movimiento, la tipografía, la opacidad y los colores de los gráficos. Incluye una paleta nueva para todos los colores menos `primary` y `neutral`, con más diferencia entre ellos. Todavía no generan nada: `theme.css` sigue siendo la fuente de verdad y las clases no cambian.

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
