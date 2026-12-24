---
name: release
description: Publica una nueva versión de Humanist DS. Revisa los cambios desde el último tag, decide el número según SemVer, actualiza la versión, Getting started y el Changelog, y crea el commit, el tag y el GitHub Release.
disable-model-invocation: true
---

Publica una versión nueva de Humanist DS. Habla con el usuario de forma corta y sencilla.

## Cómo se elige el número

Cada versión es un tag de git (`v0.1.1`) y las apps la instalan con él. El número sigue [SemVer](https://semver.org/lang/es/), leído desde quien usa los tokens:

| Cambio | Versión | Ejemplos |
|---|---|---|
| La app tiene que cambiar código | *major* (`1.0.0` → `2.0.0`) | Renombrar o quitar un token o una clase; cambiar cómo se activa el modo; subir la versión mínima de Tailwind |
| Algo nuevo que no rompe nada | *minor* (`1.0.0` → `1.1.0`) | Un token, un paso de escala o una guía nuevos |
| El mismo rol con otro valor | *patch* (`1.0.0` → `1.0.1`) | Ajustar un tono por contraste; corregir la documentación |

Mientras la versión empiece por `0.`, el sistema aún se está definiendo: un cambio que rompe sube el *minor* (`0.1.0` → `0.2.0`). Cada entrada del Changelog explica qué hay que cambiar en la app.

## 1. Comprobar el punto de partida

- Rama `main`, sin cambios sin commit (salvo `.claude/`) y al día con `origin/main` (`git fetch` y comparar). Si algo no cuadra, para y dilo.
- Último tag: `git describe --tags --abbrev=0`.

## 2. Ver qué cambió desde el último tag

- `git log <tag>..HEAD --oneline` y `git diff <tag>..HEAD --stat`.
- Mira en detalle `git diff <tag>..HEAD -- src/styles lib package.json`. Es lo que reciben las apps.
  - Token, clase, componente o prop quitados o renombrados, cambio en `exports`, en `peerDependencies` o en cómo se activa el modo → **rompe**.
  - Token, componente, prop, paso de escala o guía nuevos → **nuevo**.
  - Un rol con otro valor, o solo documentación → **ajuste**.
- Si no hay commits desde el tag, dilo y para.

## 3. Proponer y esperar

Muestra al usuario, en pocas líneas:

- La versión nueva y por qué (el cambio de mayor nivel que encontraste). Mientras la versión empiece por `0.`, un cambio que rompe sube el *minor*.
- El borrador de la entrada del Changelog: **un resumen, no la lista de cambios**. Una o dos frases y, si hace falta, hasta cuatro puntos de una línea con lo que nota quien usa el sistema. Sale de lo que haya bajo `## Sin publicar` y de los commits, agrupado por tema; los arreglos y los detalles de la documentación no se nombran uno a uno. Si algo rompe, un punto lo dice y remite a las notas del Release.
- El borrador de las notas del Release: el mismo resumen y, si algo rompe, la lista completa de lo que tiene que cambiar la app (`antes` → `ahora`).

No sigas hasta que el usuario apruebe la versión y el texto.

## 4. Aplicar

- `npm version <x.y.z> --no-git-tag-version`, que actualiza `package.json` y `package-lock.json`.
- `src/stories/GettingStarted.mdx`: cambia el tag del paso "1. Instalar" (el comando y la frase de debajo) por el nuevo.
- `CHANGELOG.md`: sustituye `## Sin publicar` y todo su contenido por el resumen aprobado, con el título `## [x.y.z](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/vx.y.z) · <día> de <mes> de <año>` (si no existe, añade la entrada encima de la última).
- Busca el número anterior con `grep` fuera de `node_modules`, `storybook-static` y el Changelog, por si aparece en otro sitio.

## 5. Verificar

`npm test`, `npm run typecheck` y `npm run build-storybook`. Si algo falla, para y dilo.

## 6. Commit, tag y push

Enseña el diff y pide confirmación. Avisa de que el push a `main` actualiza la web de documentación.

Con un sí:

- Git no tiene identidad en este equipo. Usa `-c` sin cambiar la configuración:
  `git -c user.name=emanosalva-ux -c user.email=370388934+emanosalva-ux@users.noreply.github.com commit -m "Publicar x.y.z: <resumen>"`
- `git tag vx.y.z` (con el mismo `-c` si pide identidad).
- `git push origin main` y `git push origin vx.y.z`.
- Crea el GitHub Release con las notas aprobadas en el paso 3: `gh release create vx.y.z --title "x.y.z" --notes-file <archivo temporal>`. El enlace de la versión en el Changelog apunta a él.

Termina con una línea: la versión publicada y el comando para instalarla.
