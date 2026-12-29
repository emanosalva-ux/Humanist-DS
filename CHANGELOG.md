# Changelog

Los cambios relevantes de Humanist, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **Componentes nuevos:** Avatar, AvatarGroup, Checkbox, CheckboxGroup, RadioButtonGroup, SegmentedButton, Switch y Tabs.
- **Textos:** `copy.field.required`, para que el lector de pantalla diga que un grupo de casillas es obligatorio.
- **`text-secondary`:** es más claro en dark, para que se lea mejor.
- **`bg-surface-hover`:** color nuevo para el hover de lo que tiene `bg-surface` en reposo, como una card pulsable.
- **Skills:** la skill `humanist` se divide en siete: la base común y seis por tarea, para definir flujos, diseñar en Paper, programar y revisar código. Usan los patrones que existen para los estados de una pantalla y, si no hay uno, paran y piden reportarlo. No hacen las conexiones con backend. Se copian todas juntas; AI agents explica cuándo se usa cada una y trae el comando, y Getting started recuerda ejecutarlo al actualizar.
- **Skills de Paper:** se diseña con instancias de los componentes. Si uno no está en el archivo, el agente lo trae del código en vez de dibujarlo a mano. Los iconos se eligen por su nombre de Lucide.
- **Controles de icono:** en Badge, Button, Icon e IconButton se puede elegir cualquier icono de Lucide, y «Show code» lo escribe con su import.
- **Revisión de clases:** `npx humanist-check` y `check_classes` avisan también de las clases que no existen, inventadas o mal escritas, como `bg-card`. Una app que ya pasaba la comprobación puede tener avisos nuevos.
- **Servidor MCP:** la búsqueda de tokens entiende más formas de pedir lo mismo, como «tarjeta» o «texto secundario», y enseña los más cercanos si ninguno coincide del todo. Los ejemplos de los componentes llevan todos sus imports, y los de Tabs ya se pueden copiar.

## [0.6.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.6.0) · 27 de diciembre de 2026

Diez componentes nuevos, con los primeros campos de formulario, y los textos más comunes listos para importar.

- **Componentes nuevos:** Badge, BadgeFilter, ContextualMenu, Divider, Icon, InputField, InputFieldOptions, InputOtp, TextArea y Tooltip. El paquete pide ahora también `react-dom` 19.
- **Textos:** los que más se repiten, como «Guardar», se importan de `humanist/copy`.
- **Cambia el aspecto:** `shadow-sm` es más suave, y `border-strong` y `border-default-hover` contrastan más. El texto cortado y el nombre de un IconButton se ven en un tooltip.
- **Documentación:** una introducción en cada sección, los componentes agrupados por su función y ejemplos que se pueden copiar en una app.

## [0.5.3](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.3) · 25 de diciembre de 2026

Mejoras de la skill `humanist` al diseñar en Paper. No cambian los estilos ni los componentes.

- **Menos llamadas:** lee todo junto, dibuja por secciones y hace una sola captura al terminar.
- **Más cuidado con el archivo:** relee el diseño antes de cambiarlo y avisa si un token no coincide con el de Humanist.

## [0.5.2](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.2) · 25 de diciembre de 2026

Mejoras para los agentes de IA. No cambian los estilos ni los componentes.

- **Skill `humanist`:** lo de Paper va en un archivo aparte, que solo se lee si se usa Paper. Explica también cómo pasar un diseño a código: cada token, a su clase, y cada capa, a su componente.
- **Servidor MCP:** la búsqueda encuentra un token por su nombre, como `--background-surface`.

## [0.5.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.1) · 25 de diciembre de 2026

Mejoras para los agentes de IA. No cambian los estilos ni los componentes.

- **Servidor MCP:** la búsqueda de tokens entiende frases como «fondo de una card», y la revisión de clases avisa si falta Tailwind en la app.
- **Skill `humanist`:** en Paper, los textos llevan su interletrado y los tokens se crean con su nombre.
- **Getting started:** explica cómo activar Tailwind en Vite.

## [0.5.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.0) · 25 de diciembre de 2026

El sistema pasa a llamarse Humanist, y todas las páginas de Foundations quedan revisadas.

- **Hay que cambiar la app:** el nombre del paquete, las importaciones y algunas clases. La lista completa está en las [notas de la versión](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.0).
- **Modo:** la app sigue la preferencia del sistema, light o dark.
- **Nuevo:** el componente Link, las clases de capas (`z-*`) y `npx humanist-check`, que busca las clases que no son de Humanist.
- **Documentación:** Accessibility ampliada, y páginas nuevas de Layers y Patterns.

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
