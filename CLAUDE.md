# Humanist

Sistema de diseño: tokens para Tailwind v4, componentes de React (`src/components/`) y documentación en Storybook.

## Fuente de verdad

- **El código manda.** Los tokens viven en los JSON de `tokens/`; si un nombre difiere en otro sitio, vale el de los JSON.
- **`src/styles/theme.css` se genera** con `npm run build:tokens`. No lo edites: cambia el JSON, genera y guarda los dos juntos. Un test avisa si no coinciden.
- **`lib/` se genera** con `npm run build:components`: es lo que reciben las apps y el servidor MCP. No lo edites; ejecútalo al cambiar un componente, sus stories o `src/copy/`.
- **Cada regla vive en un solo sitio.** Léela en la rama en la que trabajas antes de actuar. Enlázala; no la copies.
  - **Uso** (qué clase va en cada sitio, accesibilidad, textos): en las páginas `src/stories/**/*.mdx`.
  - **Tokens** (capas, nombres, grupos, sufijos, cómo se añaden): en `docs/tokens.md`.
  - **Vocabulario del sistema** (qué significa cada término): en `docs/glosario.md`.
  - **Nombres de componentes y props:** en `docs/componentes.md`.
- **`docs/` es la documentación interna,** para quien mantiene el sistema. Storybook es para quien lo usa: lo de una no va en la otra.
- No listes tokens en ningún texto: apunta a `theme.css`.
- Sin referencias a Figma en la documentación.

## Reglas

- En código se usa la **clase** del token (`bg-surface`), elegida por su función y no por su aspecto. Nada para el modo dark: el color cambia solo.
- Nunca primitivos (`--palette-*`, `--scale-*`, `--alpha-*`) ni valores sueltos fuera de los JSON.
- Crear o renombrar un token requiere aprobación. Los tokens se renombran, no se eliminan. Sin tokens para un solo componente.
- El sistema sigue **atomic design**: cada componente se construye con las piezas que ya existen, y estas van primero. Antes de proponer uno, lee «Atomic design» en `docs/componentes.md`.
- Componentes en PascalCase, sin espacios, barras ni prefijos.
- La documentación es para personas y para agentes de IA: frases claras y completas, sin depender de imágenes.

## Idioma de la documentación

Términos clave en inglés y explicaciones en español, para que los nombres de la documentación sean los mismos que en el código.

| Va en inglés | Va en español |
|---|---|
| Títulos de página y de sección que nombran un concepto: `Colors`, `Spacing`, `Getting started` | Las explicaciones, las reglas y los ejemplos en prosa |
| Nombres de tokens, clases y variables: `background`, `text-default` | Títulos de sección que describen una acción: «Reglas de uso», «Cuándo usar cada tamaño» |
| Términos de diseño que el equipo usa tal cual: `token`, `primitive`, `semantic`, `layout`, `overlay` | Los textos de interfaz de la aplicación (ver `guides/UXWriting.mdx`) |

- **Nombres de código:** en formato de código y tal como están en `theme.css`. Si difieren en otro sitio, gana el del código.
- **Títulos de página:** en inglés, con mayúscula solo en la primera palabra (`Getting started`, `Skeleton loading`).
- **Primera aparición de un término:** en negrita o en código, con su explicación en español al lado. Si es nuevo, añádelo a `docs/glosario.md`.
- **No traducir un término clave a medias:** «un `token` semántico», no «un símbolo semántico».
- Ejemplo: «Los tokens `foreground` se usan sobre un `background` con contraste suficiente», no «Los tokens de texto se usan sobre un fondo con contraste suficiente».

## Pendientes

Lo pendiente va en `PENDIENTES.md`. Al terminarlo, se borra de ahí y se explica en el mensaje del commit.

## Antes de terminar

Sigue la lista «Antes del pull request» de `src/stories/Contributing.mdx`.

## Git

- No hagas commit ni push sin que se pida. Cada push a `main` actualiza la web de documentación.
- Git no tiene identidad en este equipo. Sin cambiar la configuración, usa:
  `git -c user.name=emanosalva-ux -c user.email=370388934+emanosalva-ux@users.noreply.github.com commit …`
- Cada cambio se anota en `CHANGELOG.md` bajo `## Sin publicar`. El número de versión lo pone `/release`; no lo cambies a mano.

## Componentes

Antes de crear o cambiar un componente, sin esperar a que se pida:

1. Carga la skill `design:design-handoff`. Si no está instalada, dilo y explica cómo instalarla (`docs/componentes.md`).
2. Lee `docs/componentes.md` y sigue sus pasos.
3. Presenta la propuesta como **Handoff spec**, con la estructura de la skill («Paso 1»). Cargar la skill sin escribir el spec no cuenta.
4. No escribas código hasta que se apruebe. Al construirlo, el spec pasa a ser la página del componente.

## Agentes

- `token-master`: crea o cambia tokens. Primero propone; aplica solo con aprobación.

## Cómo hablar con el usuario

Vale para el chat principal y para los agentes: respuestas cortas y sencillas, en español. Ve al grano y da el detalle solo si te lo piden.
