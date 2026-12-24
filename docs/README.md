# Documentación interna

Para quien mantiene Humanist DS. Explica cómo está hecho el sistema y cómo se cambia.

Cómo **usarlo** en una app está en [Storybook](https://emanosalva-ux.github.io/Humanist-DS/). Esta carpeta no sale ahí ni se
instala con el paquete.

| Quiero… | Dónde |
|---|---|
| Entender los tokens, o crear y cambiar uno | [Tokens](tokens.md) |
| Crear o cambiar un componente | [Agente `componentes`](../.claude/agents/componentes.md): nombres, props y qué necesita |
| Saber qué comprobar antes de un pull request | [Contributing](../src/stories/Contributing.mdx) |
| Publicar una versión | [Skill `release`](../.claude/skills/release/SKILL.md) |
| Saber qué hay en cada carpeta | [README](../README.md#estructura) |
| Ver lo que falta por hacer | [Pendientes](../PENDIENTES.md) |

## Cómo se escribe aquí

- **Cada regla, en un solo sitio.** Si ya está en otra página, se enlaza. Las instrucciones de los agentes de IA también
  leen estas páginas en vez de copiarlas.
- **Se cambia en el mismo commit** que el código que describe.
- **Sin listas de tokens ni de valores:** se quedan viejas. Los reales están en `tokens/`.
