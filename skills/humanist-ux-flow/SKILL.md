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

## 2. Pregunta lo que falta

Pregunta solo lo que cambia el flujo y no responde ninguna fuente. **No inventes reglas, límites ni permisos:** lo que nadie confirme se escribe como pregunta
abierta.

## 3. Escribe el archivo

Va en la app, en `docs/ux/<funcionalidad>.md`, sin datos de pacientes reales. Si ya existe, actualízalo. Lleva estas secciones, en este orden:

1. **Objetivo:** quién lo usa, para qué y en qué situación.
2. **Historias:** identificador y título de cada una, o de dónde sale el encargo.
3. **Flujos:** un diagrama Mermaid por flujo, con el camino normal y los alternativos: error, cancelar, sin permiso. Debajo, los mismos pasos en texto.
4. **Pantallas:** por cada una, su propósito, los datos que muestra por orden de importancia y sus acciones.
5. **Estados:** una tabla por pantalla con las columnas Estado, Cuándo ocurre, Qué se ve y Texto. Cubre normal, carga, vacío, error, sin permiso y éxito; si uno no
   aplica, dilo.
6. **Piezas:** qué componentes y patrones de Humanist usa cada pantalla y cuáles faltan.
7. **Accesibilidad:** orden del foco, a dónde va tras cada acción y qué se anuncia.
8. **Criterios de aceptación:** frases que se puedan comprobar, cada una con su historia.
9. **Preguntas abiertas:** lo que falta por confirmar, las contradicciones entre historias y lo que ninguna cubre.

Los textos siguen el paso 5 de `humanist`. No elijas colores ni medidas: se deciden al diseñar. Di qué datos necesita cada pantalla, pero no cómo se
obtienen: eso es de backend.

Una pieza que falta no te hace parar aquí, a diferencia del paso 3 de `humanist`: anótala y ofrece el reporte. Sí hará parar a quien diseñe o programe.

## 4. Pide el visto bueno

Enseña los flujos, las pantallas, lo que falta en Humanist y las preguntas abiertas, con el enlace al archivo. **Para y espera la respuesta.** Si piden
cambios, actualiza el archivo y vuelve a enseñarlo.

Cuando lo aprueben, propón seguir con `humanist-paper-screen` para diseñarlo en Paper o con `humanist-build-screen` para programarlo.
