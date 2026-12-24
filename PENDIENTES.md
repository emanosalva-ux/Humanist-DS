# Pendientes · Humanist DS

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

> Fuente de verdad de los tokens: `src/styles/theme.css`.

---

## Tokens en JSON

Los archivos de `tokens/` aún no generan nada: `theme.css` sigue mandando y un test
(`src/tokens/json.test.ts`) avisa si dejan de coincidir.

- [ ] **Descripciones de `radius`:** escribirlas al construir los componentes. Hay cinco
      usos en Foundations/Radius; faltan los de `lg` y `xl`. Después, quitar la
      excepción de `src/tokens/json.test.ts`.
- [ ] **Bloquear los demás grosores de borde:** solo valen 1, 2, 4 y 8 px, pero Tailwind crea
      `border-N` con cualquier entero. `@source not inline("border-{,t-,r-,b-,l-,x-,y-}{3,{5..7},{9..12}}")`
      quita las clases sin variante; falta comprobar `hover:border-3`, `divide-*` y
      similares.
- [ ] **Quitar `0_5` de `spacing`:** ya no está en los JSON y sí en `theme.css`. Antes de
      quitarlo, cambiar `py-0.5` en `src/docs/ui.tsx` y avisar a las apps.
- [ ] **Quitar los anchos con nombre de `theme.css`:** en los JSON ya son medidas de
      `sizing`. `content-sm` es `180`, `content-md` es `208`, `content-lg` es `256`,
      `content-full` es `full`, `sidebar` es `72`, `sidebar-wide` y `overlay-xs` son
      `80`, `overlay-sm` es `88`, `overlay-md` es `112`, `overlay-lg` es `128` y
      `max-h-overlay` es `max-h-208`. Antes de quitarlos, cambiar la documentación y la
      regla de nombres de layout del agente `tokens`, y avisar a las apps. Los usos de
      la columna lateral y de los overlays solo están en `src/tokens/layout-usage.ts`:
      llevarlos a la página de cada componente.
- [ ] **`sizing` en Tailwind:** llega hasta 1440 px, pero sus pasos de más de 96 px aún no
      son clases. Con `--width-*`, `--height-*` y `--size-*` existe `w-208` sin crear
      `p-208`.
- [ ] **Clase `focus-ring`:** al empezar los componentes, crearla con `@utility` para no
      repetir tres clases en cada uno: color `effect-focus`, grosor de 2 px y separación
      de 4 px. El foco se dibuja solo con `outline`, porque `ring` no se ve en el modo de
      contraste alto de Windows. En los campos, el mismo `outline` sin separación. Cambiar
      entonces Foundations/Accessibility, Foundations/Shadows, el Glossary, el buscador de
      Catalog y la descripción de `effect.focus`, y dejar de recomendar `ring-focus`.
- [ ] **Descripciones de `shadow`:** escribir los usos y los ejemplos al construir los
      componentes. Los actuales están en Foundations/Shadows. Después, quitar la excepción
      de `src/tokens/json.test.ts`.
- [ ] **Paleta nueva:** en los JSON, `red`, `orange`, `yellow`, `green`, `blue` y `purple` son
      distintos de los de `theme.css`, y el mismo paso tiene la misma claridad en todos.
      `primary` y `neutral` no cambian. Al conectar Style Dictionary cambian los colores de
      estado y de categoría: revisar las páginas de Colors y avisar a las apps.
- [ ] **Chart:** los JSON ya tienen los colores nuevos. Al conectar Style Dictionary, cambiar
      Foundations/Charts y sus ejemplos, quitar «Colores de `chart`» de esta lista y avisar
      a las apps de lo que se sustituye:
      - `chart-brand-1…6` por `chart-scale-1…6`.
      - `chart-brand` y `chart-brand-active` por `chart-scale-3`.
      - Los `-active` por el color de la serie; al señalar o seleccionar un elemento, los
        demás llevan `opacity-dimmed`.
      - Los `-alpha` por `/20`, el único valor permitido: `fill-chart-green/20`.
- [ ] **Opacity:** `opacity-dimmed` ya está en los JSON, pero su clase no se genera hasta conectar
      Style Dictionary. Entonces, añadirla a Foundations/Opacity. El componente de gráfico la
      aplica a los demás elementos cuando uno se señala (mouse, teclado o toque) o se selecciona.
- [ ] **Motion:** `ease-in-out` y `ease-bounce` ya están en los JSON, pero sus clases no se generan hasta conectar
      Style Dictionary. Entonces, añadirlas a Foundations/Motion y poner por defecto 150 ms
      y `ease-out` (`--default-transition-duration` y
      `--default-transition-timing-function`). Escribir los usos de `duration` 100, 150,
      200 y 400 al construir los componentes, y quitar la excepción de
      `src/tokens/json.test.ts`.
- [ ] **Estilos de texto:** al conectar Style Dictionary, `base` y `sm` tendrán peso normal
      por defecto y `xs`, medium. Buscar antes en las apps los textos que hoy heredan el
      peso de su contenedor. Al construir los componentes, aplicar lo que Tailwind no
      admite en `text-*`: `textWrap` en `Heading` y `Text`, y `paragraphSpacing` y
      `listSpacing` en quien agrupa párrafos y listas.
- [ ] **Style Dictionary:** generar `theme.css` y los datos de la documentación desde
      los JSON. Al hacerlo, cambiar la fuente de verdad en `CLAUDE.md` y en el agente
      `tokens`, quitar `color-usage.ts` y adaptar el gestor de tokens, que hoy edita
      `theme.css`. La paleta de los JSON está en OKLCH y la de `theme.css`, en hex:
      decidir en cuál se genera y, si es OKLCH, adaptar lo que hoy lee hex
      (contraste, tablas de color y gestor).
      Style Dictionary no conoce `$extensions.alpha`: sin traducirlo con `color-mix()`, las
      sombras y `background.overlay` saldrían opacos. Los pesos (`font-weight`) son
      primitivos, pero deben generar clases (`font-bold`): incluirlos en la tabla.

## Componentes

- [ ] **Chart:** implementar los patrones de la escala `chart-scale-1…6`.
- [ ] **Skeleton:** construir `Skeleton`, `SkeletonText`, `SkeletonGroup` y
      `useSkeleton` según Guides/Skeleton loading (especificación y tests).
- [ ] **Tooltip, antes de tablas y cards:** construirlo y usarlo en `Text` y
      `Heading` para mostrar el texto cortado. Sustituye al `title` nativo, que
      no llega a teclado ni a pantallas táctiles.
- [ ] **AvatarGroup:** al construirlo, superponer los avatares del slot `avatars`
      con −12 px (`-space-x-3`), la única excepción a la escala de espaciado, y
      explicarla en su página.
- [ ] **Publicar los componentes en el paquete:** hoy solo publica CSS,
      documentación y el servidor MCP. Faltan React como `peerDependency` (19 o
      superior: `ref` llega como prop), cómo se compilan, su entrada en
      `exports` y que el Tailwind de la app lea sus clases (`@source`). Al
      hacerlo, quitar el aviso de la página Catalog y del `README.md`.
- [ ] **Estado `loading` en los componentes de datos** (Card, List, Table, Chart),
      cuando se construyan: compuesto con las piezas del Skeleton sobre el
      layout del propio componente. Sin `CardSkeleton` ni similares.
- [ ] **Bloques de la documentación con componentes reales:** las páginas de
      Storybook se arman con piezas propias de `src/docs` (`Callout`, tablas,
      escalas…). Cuando exista el componente de Humanist equivalente, reemplazar
      la pieza por él, para que la documentación use los mismos componentes que
      el producto.
- [ ] **Tarjetas de Welcome:** `SectionCard` (en `src/docs/ui.tsx`) es
      provisional; reemplazarla por la tarjeta del sistema cuando exista y
      añadir un icono de Lucide a cada tarjeta.

## Servidor MCP (AI agents)

- [ ] **Fase 2, componentes:** ya existen los primeros; añadir al servidor
      (`src/mcp`) herramientas para listar componentes y leer sus props,
      ejemplos y accesibilidad. Desde entonces, cada componente nuevo sale
      también en el MCP; anotarlo en el agente `componentes`.
- [ ] **Comprobar clases:** valorar una herramienta que revise un `className`
      y avise de clases que no existen en el sistema (`bg-red-500`, `p-7`),
      como el ESLint del sistema de WordPress.

## Foundations

- [ ] **Colores de `chart`:** revisar las series y sus nombres con los criterios
      de los demás colores (hoy solo cambió `chart-primary` a `chart-brand`).
      Encontrado al escribir Foundations/Charts:
      - En light, los colores normales de serie no llegan a 3:1 sobre la página
        (de 1,43:1 en green a 2,24:1 en gray).
      - Con daltonismo, red y green se confunden, y red y orange se parecen.
      - En dark, `chart-brand-5` y `-6` casi no se ven (2,07:1 y 1,62:1).
      - No hay serie yellow, y solo green y gray tienen `-alpha`.
- [ ] **Páginas de Foundations:** revisarlas todas, una por una.

## Arquitectura de la documentación

- [ ] **Parche de Storybook al actualizarlo:** `patches/storybook+11.0.7.patch`
      cambia el alto de las filas del sidebar de 28 a 32 px. Al subir de versión
      Storybook, rehacer el parche (`npx patch-package storybook`) o quitarlo si
      Storybook ya permite elegir el alto.
- [ ] **Estado en la cabecera de los componentes:** ya existen los primeros;
      añadir a `PageHeader` (en `src/docs/PageFrame.tsx`) el estado del componente.
- [ ] **Colors › Usage and examples:** cuando haya componentes, añadir al final
      de Foundations/Colors ejemplos reales (p. ej. un menú y una card) que
      muestren qué clase de color lleva cada parte.

- [ ] **Typography › Usage, ejemplos:** cuando existan los componentes (diálogo,
      pestañas, aviso), añadir ejemplos hechos con ellos, con etiquetas que
      señalen el estilo de cada texto, y su explicación en prosa.
- [ ] **Banners en las páginas principales:** añadir un banner a cada página
      principal, como el de Welcome (`.page-banner`). Las imágenes miden
      1000 × 280 px y van en `.storybook/public/images/`.
- [ ] **Imagen del banner de Welcome:** hacer una imagen mejor para el banner
      actual, a 1000 × 280 px.

## Hotkeys

Decisiones por tomar sobre los atajos de Guides/Hotkeys.

- [ ] **Alcance:** si los atajos del registro valen con el menú abierto, con la
      fila seleccionada o enfocada, o en toda la pantalla.
- [ ] **Teclas de una sola letra (WCAG 2.1.4):** `Shift+A` y `Shift+R` son
      atajos de carácter. Decidir si se cambian por combinaciones con `Ctrl` o
      `Alt`, si se pueden desactivar, o si solo valen con el foco en la fila.
- [ ] **Formato:** confirmar la propuesta de la guía (texto con `+` y teclas en
      inglés, como `Shift+A`) y los equivalentes en Mac.
- [ ] **Tecla de "Ir al registro de seguridad" (`Shift+R`):** decidir si se
      muestra o se queda oculta, y por qué.
- [ ] **Conflicto potencial:** `Ctrl+Enter` (Exportar) suele usarse para enviar
      un formulario; confirmar que no choca con los de la misma pantalla.
