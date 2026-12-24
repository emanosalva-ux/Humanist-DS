# Changelog

Los cambios relevantes de Humanist DS, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **Tokens:** `theme.css` se genera desde los JSON de `tokens/` con Style Dictionary y ya no se edita a mano.
- **Colores:** todos cambian menos los de marca y los grises. Hay más diferencia entre ellos, y el mismo paso tiene la misma claridad en todos. Los nombres de las clases no cambian.
- **Gráficos, rompe:** `chart-brand-1…6` → `chart-scale-1…6`; `chart-brand` y `chart-brand-active` → `chart-scale-3`; `chart-*-active` → `chart-*`, y lo demás con `opacity-dimmed`; `chart-*-alpha` → `chart-*/20`.
- **Anchos, rompe:** `w-sidebar` → `w-72`; `w-sidebar-wide` y `w-overlay-xs` → `w-80`; `w-overlay-sm` → `w-88`; `w-overlay-md` → `w-112`; `w-overlay-lg` → `w-128`; `max-h-overlay` → `max-h-208`; `max-w-content-sm` → `max-w-sm`; `max-w-content-md` → `max-w-md`; `max-w-content-lg` → `max-w-lg`; `max-w-content-full` → `max-w-full`. Hay pasos hasta 1440 px.
- **Breakpoints, rompe:** `sm` pasa de 640 a 412 px, `md` de 768 a 744, `lg` de 1024 a 1280, `xl` de 1280 a 1440 y `2xl` de 1536 a 1920. Las clases se llaman igual, pero saltan en otro ancho. Página nueva: Foundations/Breakpoints.
- **Radio, rompe:** desaparece `rounded-xs` (6 px). Usa `rounded-2xs` (4 px). `rounded-full` pasa de 9999 px a 100 %: en un elemento cuadrado sigue siendo un círculo, y en uno rectangular pasa de píldora a óvalo.
- **Otras clases, rompe:** desaparecen `p-0.5` y el resto de `0.5`, `ring-focus` (usa `outline-2 outline-focus`), y los anchos y variantes de contenedor de Tailwind que no son `sm`, `md` ni `lg` (`max-w-xl`, `@xl:`…). Esos tres miden ahora 720, 832 y 1024 px.
- **Texto:** `text-base` y `text-sm` traen peso normal y `text-xs`, medium. Un texto que heredaba el bold de su contenedor necesita `font-bold`.
- **Texto sobre la marca:** `text-on-brand` pasa de un azul muy claro a casi blanco, en light y en dark.
- **Peso:** vuelve `font-semibold` (600), solo con `text-sm`: para los botones y la columna destacada de una tabla.
- **Componentes:** ya se instalan con el paquete, desde `humanist-ds/components`: Button, IconButton, Heading, Text y TextMono. Necesitan React 19.
- **Servidor MCP:** los agentes de IA pueden consultar los componentes, con `list_components`, y sus props y ejemplos, con `get_doc`.
- **Skill:** el paquete incluye `skills/humanist-ds`, el proceso para que un agente diseñe solo con lo que existe y avise de lo que falta.
- **Foco:** el anillo es algo más suave (80 % de opacidad) y va pegado al elemento. Quita `outline-offset-4`; `outline-focus` no cambia de nombre.
- **Documentación:** todas las reglas de accesibilidad están ahora en Foundations/Accessibility, ordenadas por tema. Los dos principios del producto también están ahí y salen de UX writing. Las palabras de los botones (Guardar, Eliminar, Volver…) pasan a Recurring copy. Cada página separa su título del contenido con una línea. Las páginas de componentes también tienen footer. Cada página tiene un índice a la derecha.
- **Movimiento:** `transition` usa `ease-out` si no se indica otra curva. Nuevas: `ease-in-out`, `ease-bounce` y `duration-1600`, para el bucle de carga.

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
