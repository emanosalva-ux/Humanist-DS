---
name: release
description: Publica una nueva versión de Humanist DS. Revisa los cambios desde el último tag, decide el número según SemVer, actualiza la versión, Installation y el Changelog, y crea el commit y el tag.
disable-model-invocation: true
---

Publica una versión nueva de Humanist DS. Habla con el usuario de forma corta y sencilla.

La regla para elegir el número está en `src/stories/reference/Changelog.mdx`, sección "Versiones". Léela; no la copies aquí.

## 1. Comprobar el punto de partida

- Rama `main`, sin cambios sin commit (salvo `.claude/`) y al día con `origin/main` (`git fetch` y comparar). Si algo no cuadra, para y dilo.
- Último tag: `git describe --tags --abbrev=0`.

## 2. Ver qué cambió desde el último tag

- `git log <tag>..HEAD --oneline` y `git diff <tag>..HEAD --stat`.
- Mira en detalle `git diff <tag>..HEAD -- src/styles package.json`. Es lo que reciben las apps.
  - Token o clase quitados o renombrados, cambio en `exports`, en `peerDependencies` o en cómo se activa el modo → **rompe**.
  - Token, paso de escala o guía nuevos → **nuevo**.
  - Un rol con otro valor, o solo documentación → **ajuste**.
- Si no hay commits desde el tag, dilo y para.

## 3. Proponer y esperar

Muestra al usuario, en pocas líneas:

- La versión nueva y por qué (el cambio de mayor nivel que encontraste). Mientras la versión empiece por `0.`, un cambio que rompe sube el *minor*.
- El borrador de la entrada del Changelog, con el mismo formato que las anteriores. Parte de lo que ya haya bajo `## Sin publicar` y completa lo que falte según los commits. Si algo rompe, di qué tiene que cambiar la app.

No sigas hasta que el usuario apruebe la versión y el texto.

## 4. Aplicar

- `npm version <x.y.z> --no-git-tag-version`, que actualiza `package.json` y `package-lock.json`.
- `src/stories/getting-started/Installation.mdx`: cambia el tag del paso "1. Instalar" (el comando y la frase de debajo) por el nuevo.
- `src/stories/reference/Changelog.mdx`: convierte `## Sin publicar` en la entrada de la versión, con el título `## x.y.z · <día> de <mes> de <año>` (si no existe, añade la entrada encima de la última), y actualiza el ejemplo de tag de la sección "Versiones".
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

Termina con una línea: la versión publicada y el comando para instalarla.
