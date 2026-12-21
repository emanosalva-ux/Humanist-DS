# Humanist DS

Sistema de diseño: tokens para Tailwind v4 y documentación en Storybook. Aún no hay componentes.

## Fuente de verdad

- **El código manda.** Los tokens viven en `src/styles/theme.css`; si un nombre difiere en otro sitio, vale el del código.
- **Las reglas viven en las páginas** `src/stories/**/*.mdx`. Léelas en la rama en la que trabajas antes de actuar. Enlázalas; no las copies ni en otras páginas ni en archivos para agentes.
- No listes tokens en ningún texto: apunta a `theme.css`.
- Sin referencias a Figma en la documentación.

## Reglas

- Nunca primitivos (`--palette-*`, `--scale-*`, `--alpha-*`) ni valores sueltos fuera de `theme.css`.
- Crear o renombrar un token requiere aprobación. Los tokens se renombran, no se eliminan.
- Componentes en PascalCase, sin espacios, barras ni prefijos (ver `tokens/Naming.mdx`).
- Documentación: explicaciones en español, términos clave en inglés (ver `getting-started/Language.mdx`).
- La documentación es para personas y para agentes de IA: frases claras y completas, sin depender de imágenes.

## Pendientes

Lo pendiente va en `PENDIENTES.md`. Al terminarlo, se borra de ahí y se explica en el mensaje del commit.

## Antes de terminar

- `npm test` y `npm run typecheck`.
- `npm run test:stories` si cambian stories o páginas con componentes.
- Revisa el cambio en light y en dark.

## Git

- No hagas commit ni push sin que se pida. Cada push a `main` actualiza la web de documentación.
- Git no tiene identidad en este equipo. Sin cambiar la configuración, usa:
  `git -c user.name=emanosalva-ux -c user.email=370388934+emanosalva-ux@users.noreply.github.com commit …`
- Cada cambio se anota en el Changelog bajo `## Sin publicar`. El número de versión lo pone `/release`; no lo cambies a mano.

## Agentes

- `tokens`: crea o cambia tokens. Primero propone; aplica solo con aprobación.
- `revisor`: revisa cambios sin modificar nada.

## Cómo hablar con el usuario

Vale para el chat principal y para los agentes: respuestas cortas y sencillas, en español. Ve al grano y da el detalle solo si te lo piden.
