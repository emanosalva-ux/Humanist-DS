# Mantenimiento

Lo que conviene revisar cada cierto tiempo, además de lo que ya comprueban los tests. Los plazos son una propuesta.

## Cada semana

- **Issues:** responder los nuevos, en el plazo que marca [Gobierno](gobierno.md#qué-pasa-con-una-petición).

## Cada mes

- **[Pendientes](../PENDIENTES.md):** quitar lo que ya no aplica y elegir lo siguiente.

## Con cada versión

- **[Adopción](adopcion.md):** qué apps siguen en una versión antigua y por qué.
- **Prueba en una app:** instalar la versión en una app y comprobar que las clases y los componentes funcionan.
- **Skills de `skills/`:** pedir a un agente una pantalla y mirar si carga la que toca y usa solo lo que existe. También tras varios cambios de tokens,
  componentes o reglas.

## Cada tres meses

- **Dependencias:** `npm outdated` y `npm audit`. Las que pueden cambiar algo en las apps son Tailwind, React y `lucide-react`.
- **Storybook:** `patches/storybook+11.0.7.patch` cambia el alto de las filas del sidebar de 28 a 32 px. Al subir de versión, rehacerlo
  con `npx patch-package storybook`, o quitarlo si Storybook ya deja elegir el alto.
- **Accesibilidad:** recorrer los componentes con teclado y con un lector de pantalla, en light y en dark, con zoom al 200 %. Los tests
  no ven todo.
- **Documentación:** abrir cada página de Foundations y comprobar que lo que dice sigue siendo cierto.
- **[Decisiones](decisiones.md):** si alguna se incumple a menudo, revisar la decisión, no solo el incumplimiento.
