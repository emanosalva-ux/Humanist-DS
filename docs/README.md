# Documentación interna

Para quien mantiene Humanist. Explica cómo está hecho el sistema y cómo se cambia.

Cómo **usarlo** en una app está en [Storybook](https://emanosalva-ux.github.io/Humanist-DS/). Esta carpeta no sale ahí ni se
instala con el paquete.

| Quiero… | Dónde |
|---|---|
| Entender los tokens, o crear y cambiar uno | [Tokens](tokens.md) |
| Saber qué significa un término | [Glosario](glosario.md) |
| Crear, cambiar o revisar un componente | [Componentes](componentes.md): nombres, props, documentación y la skill Handoff |
| Ver qué reglas hay ya para un componente que no existe | [Componentes por construir](componentes-por-construir.md) |
| Saber qué comprobar antes de un pull request | [Contributing](../src/stories/Contributing.mdx) |
| Saber quién decide y qué pasa con una petición | [Gobierno](gobierno.md) |
| Saber por qué algo es como es | [Decisiones](decisiones.md) |
| Publicar una versión, o corregir una ya publicada | [Publicar](publicar.md) |
| Saber qué apps usan Humanist | [Adopción](adopcion.md) |
| Hacer la revisión periódica | [Mantenimiento](mantenimiento.md) |
| Saber qué hay en cada carpeta | [README](../README.md#estructura) |
| Ver lo que falta por hacer | [Pendientes](../PENDIENTES.md) |

## Ejecutar la documentación

Requiere Node 22.12 o superior.

```bash
npm install
npm run storybook        # http://localhost:6006
npm run build:tokens     # genera theme.css desde los JSON
npm run build:components # compila los componentes para las apps en lib/
npm run build:mcp        # compila el servidor MCP y el comando humanist-check
npm test                 # tokens, contraste WCAG y documentación (sin navegador)
npm run typecheck        # TypeScript
npm run test:stories     # stories y accesibilidad (usa Chrome; si no lo tienes: npx playwright install chromium)
npm run build-storybook  # genera storybook-static/
```

La versión publicada está en GitHub Pages y se actualiza con cada push a `main`.

## Cómo se escribe aquí

- **Cada regla, en un solo sitio.** Si ya está en otra página, se enlaza. Las instrucciones de los agentes de IA también
  leen estas páginas en vez de copiarlas.
- **Se cambia en el mismo commit** que el código que describe.
- **Sin listas de tokens ni de valores:** se quedan viejas. Los reales están en `tokens/`.
