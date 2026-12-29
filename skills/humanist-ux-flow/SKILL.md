---
name: humanist-ux-flow
description: Define la experiencia de una funcionalidad antes de diseñarla o programarla, con sus flujos, pantallas, estados y criterios de aceptación. Úsala cuando pidan una funcionalidad o un flujo nuevo, partir de historias de usuario o de Eywa, o decidir qué pantallas hacen falta. No la uses para ajustes pequeños en una pantalla que ya existe, ni para dibujar o programar.
---

# Definir un flujo

Antes, carga la skill `humanist` y haz su paso 1. Aquí no se dibuja ni se programa: el resultado es un archivo que después usan diseño y frontend.

Si lo que piden es un ajuste pequeño, dilo y pasa a la skill que toque.

## 1. Reúne la información

**Historias de usuario:** están en Eywa, que se conecta como servidor MCP `documental`.

- Si te dan el identificador, lee la historia entera. Si no, busca primero en la lista del módulo, descarta por el título y lee solo las que tengan relación.
- Si son más de 8 y tu herramienta permite lanzar agentes, reparte la lectura en grupos de 8 como máximo. Cada agente devuelve, por historia, su
  identificador, quién, qué, para qué, los criterios y las contradicciones. No sigas hasta tenerlas todas.
- Solo lees: no crees ni cambies nada en Eywa.
- **Si no está conectado, dilo** y sigue con lo que te dé la persona. No pidas su token ni lo escribas.

**Sistema:** lee con `get_doc` `components-introduction`, `patterns-introduction`, `foundations-accessibility`, `guides-ux-writing` y
`guides-terminology`, y mira con `list_components` qué hay.

**App:** mira si ya existen pantallas parecidas, para seguir la misma navegación.

**Respuestas anteriores:** si la épica ya tiene reportes en `docs/ux/preguntas/<épica>/`, léelos. No repitas una pregunta que ya está en uno.

## 2. No inventes lo que falta

No inventes reglas, límites ni permisos. Lo que falte por confirmar, las contradicciones entre historias y lo que ninguna cubre van en un reporte de preguntas (paso 4).

## 3. Escribe el archivo

Va en la app, en `docs/ux/<funcionalidad>.md`, sin datos de pacientes reales. Si ya existe, actualízalo. Lee antes
`references/flujo.md`, en esta misma carpeta: es un ejemplo relleno. Arriba van la épica, el estado (Borrador o Aprobado) y los enlaces a sus reportes de preguntas.
Después, estas secciones, en este orden:

1. **Objetivo:** quién lo usa, para qué y en qué situación.
2. **Historias:** identificador y título de cada una, o de dónde sale el encargo.
3. **Flujos:** un diagrama Mermaid por flujo, con el camino normal y los alternativos: error, cancelar, sin permiso. Debajo, los mismos pasos en texto.
4. **Pantallas:** por cada una, su propósito, los datos que muestra por orden de importancia y sus acciones.
5. **Estados:** una tabla por pantalla con las columnas Estado, Cuándo ocurre, Cómo se resuelve, Qué se ve y Texto. Cubre normal, carga, vacío, error, sin permiso y
   éxito; si uno no aplica, dilo. En «Cómo se resuelve» va el patrón que lo cubre, «Reportar a diseño», «Reportar a analistas» o «No se cubre por ahora», según el paso 6 de
   `humanist`. Aquí no te hace parar: enséñalos todos juntos en el paso 5. Si lo cubre un patrón, no rellenes las dos últimas columnas.
6. **Piezas:** qué componentes y patrones de Humanist usa cada pantalla y cuáles faltan.
7. **Accesibilidad:** orden del foco, a dónde va tras cada acción y qué se anuncia.
8. **Criterios de aceptación:** frases que se puedan comprobar, cada una con su historia.

Los textos siguen el paso 5 de `humanist`. No elijas colores ni medidas: se deciden al diseñar. Di qué datos necesita cada pantalla, pero no cómo se
obtienen: eso es de backend.

Una pieza que falta no te hace parar aquí, a diferencia del paso 3 de `humanist`: anótala y ofrece el reporte. Sí hará parar a quien diseñe o programe.

## 4. Escribe el reporte de preguntas

Solo si hay preguntas. Va en `docs/ux/preguntas/<épica>/<número>-<funcionalidad>.md`, como el ejemplo de `references/preguntas.md`.

- **Uno por épica.** Si las preguntas son de varias épicas, haz un archivo para cada una. La épica la da la historia; si no la sabes, pregúntala.
- **Cada reporte es un archivo nuevo,** con el número siguiente de su carpeta: `01`, `02`… No añadas preguntas a uno que ya entregaste.
- **Cada pregunta** dice de qué tipo es, de dónde sale y a qué afecta.

Cuando la persona te dé las respuestas:

1. Escribe cada una en su pregunta, con la fecha.
2. Actualiza el archivo del flujo con lo que cambie.
3. Si todas tienen respuesta, marca el reporte como **Completado**, con la fecha, también en el enlace del flujo. Si falta alguna, sigue Pendiente: di cuáles.
4. Si una respuesta abre otra pregunta, va en un reporte nuevo.

## 5. Pide el visto bueno

Enseña los flujos, las pantallas, los estados que hay que reportar, con cada reporte redactado, lo que falta en Humanist y las preguntas, con los enlaces a los archivos. **Para y
espera la respuesta.** Anota las decisiones; si piden cambios, actualiza el archivo y vuelve a enseñarlo.

Una pantalla con estados por reportar no se puede diseñar ni programar todavía: di cuáles son.

Cuando lo aprueben, propón seguir con `humanist-paper-screen` para diseñarlo en Paper o con `humanist-build-screen` para programarlo.
