# Gestor de tokens

Herramienta interna para crear y editar tokens de color de forma visual. Solo funciona en local: no sale en Storybook ni
en el paquete.

```bash
npm run tokens   # http://localhost:6100
```

Se puede empezar con un proyecto vacío, sin las reglas de nombres ni de capas de Humanist, o importar los colores de
`src/styles/theme.css` para cambiarlos desde aquí.

## Conceptos

- **Colección:** tokens que comparten los mismos modos. Ejemplo: una paleta.
- **Modo:** una columna de valores. Ejemplo: claro y oscuro. El primero es el modo por defecto.
- **Grupo:** la parte del nombre antes de `/`. Existe mientras tenga tokens.
- **Valor:** un color propio o una referencia a otro token, los dos con opacidad.

Una referencia busca en la otra colección el modo con el mismo nombre; si no existe, usa el primero.

## Nombrar

Todo se nombra en su sitio, sin ventanas. Lo nuevo aparece con un nombre provisional listo para cambiarlo. En la tabla y
en el título del proyecto basta un clic; en la barra lateral, donde un clic abre el elemento, doble clic o F2. Enter
confirma y Escape cancela. El clic derecho abre el menú de cada fila.

## Exportar a CSS

**Exportar** convierte el proyecto en un `theme.css` completo, que se descarga o se guarda en `tools/tokens/salida/` (no se
sube a git). Exportar nunca toca
`src/styles/theme.css`.

- **Variables:** `--coleccion-grupo-nombre`. El token `gris/50` de `Paleta` es `--paleta-gris-50`.
- **Modos:** el primero va en `:root`; todos se eligen con un atributo, `data-theme="oscuro"`. Cada colección puede usar el
  suyo. Dos atributos distintos deben ir en el mismo elemento para que las referencias entre sus colecciones se actualicen.
- **Clases de Tailwind:** opcionales y por colección. Con «Fondo», ese token genera `bg-gris-50`.

## Cambiar los colores de Humanist

1. **Importar Humanist**, en la pantalla de inicio, crea un proyecto con los colores de `theme.css`.
2. Cambia, crea o renombra tokens y pulsa **Actualizar Humanist**. Verás el antes y el después de cada cambio, los
   contrastes que dejarían de cumplir y lo que haya que corregir.
3. **Actualizar theme.css** cambia solo las líneas afectadas, guarda el proyecto, pasa los tests y lista lo que queda por
   hacer: textos de uso, pares de contraste y sitios que usan un nombre antiguo.

- Nunca hace commit. El archivo anterior queda en `tools/tokens/salida/theme-anterior.css`.
- Aquí sí se aplican las capas de Humanist: la paleta lleva colores propios; los demás tokens apuntan a ella, con una
  opacidad que ya exista. Las colecciones y los modos no se renombran.
- Un token eliminado en el proyecto sigue en `theme.css`. El orden de los tokens tampoco se lleva.
- Si `theme.css` cambió en otro sitio, esos cambios se respetan. Si es el mismo token, avisa y no escribe nada.
- Tras actualizar, no se puede deshacer hacia atrás en el proyecto.

## Dónde se guarda

Cada proyecto es un archivo de `tools/tokens/proyectos/`, en el formato estándar
[DTCG](https://www.designtokens.org/). Lo que el estándar no cubre va en `$extensions.tokens`:

| Dónde | Campos |
|---|---|
| Raíz | `version`, `name`, `order` (colecciones), `source` (valores de `theme.css` al importar) |
| Colección | `id`, `modes` (nombres, en orden), `order` (ids de token), `css` (opciones de exportar) |
| Token | `id`, `modes` (valores de los modos que no son el primero), `alpha` (opacidad de las referencias) |

`$value` es el valor del primer modo. Un JSON DTCG de otra herramienta también se abre si se copia a esa carpeta, con un
nombre en minúsculas, sin espacios ni tildes; los tokens que no son de color y las descripciones de
grupo no se muestran y **se pierden al guardar**.

Las descripciones de los tokens no se muestran, pero se conservan en el JSON.

## Código

- `core/`: modelo, acciones, JSON y conversión a CSS. TypeScript puro, con tests.
- `humanist/`: importa `theme.css` y le lleva los cambios.
- `server/`: lee y escribe los proyectos y el CSS en el disco. Solo acepta peticiones de la propia página.
- `ui/`: la interfaz.
