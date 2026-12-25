# Gobierno

Quién decide en Humanist y qué pasa con una petición desde que llega.

## Quién hace qué

| Rol | Qué hace | Quién |
|---|---|---|
| Mantenedor | Aprueba los cambios, publica versiones y responde las peticiones | Esteban Manosalva, Product Designer. Por ahora, es la única persona que aprueba |
| Quien contribuye | Reporta carencias y propone cambios | Cualquier persona que use el sistema |
| Agentes de IA | Proponen y aplican lo aprobado. Nunca aprueban, ni publican sin que se les pida | — |
| Analistas de negocio | Manejan la terminología de cada módulo | Por definir |

## Qué necesita aprobación

| Cambio | Aprobación previa |
|---|---|
| Crear o renombrar un token o una clase | Sí |
| Crear un componente, o cambiar sus props o su comportamiento | Sí |
| Cambiar una regla de uso | Sí |
| Corregir un error, un texto o un test | No: va directo a un pull request |
| Publicar una versión | Sí: el número y el texto |

## Qué pasa con una petición

Cómo se reporta y qué debe incluir está en [Contributing](../src/stories/Contributing.mdx).

1. **Llega** como issue.
2. **Se comprueba** que no hay ya una forma prevista de resolverlo.
3. **Se decide** con las preguntas de abajo.
4. **Se responde** en el issue, con el motivo. Un «no» también se explica.
5. **Se hace,** o se anota en [Pendientes](../PENDIENTES.md) si queda para después.
6. **Se publica** y se avisa a las apps de [Adopción](adopcion.md) si tienen que cambiar algo.

El plazo de respuesta está por definir.

## Cómo se decide si algo entra

- ¿Lo necesita más de una pantalla o más de una app? Si es de una sola, se resuelve en la app.
- ¿Se puede hacer con lo que ya existe?
- ¿Cumple las reglas de accesibilidad?
- ¿Rompe algo en las apps? Si es así, ¿compensa el trabajo de cambiarlo?

Si la decisión cambia cómo es el sistema, se anota en [Decisiones](decisiones.md).
