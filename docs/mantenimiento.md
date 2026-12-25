# Mantenimiento

Lo que conviene revisar cada cierto tiempo, además de lo que ya comprueban los tests. Los plazos son una propuesta.

## Cada mes

- **Issues:** que ninguno siga sin respuesta.
- **[Pendientes](../PENDIENTES.md):** quitar lo que ya no aplica y elegir lo siguiente.

## Con cada versión

- **[Adopción](adopcion.md):** qué apps siguen en una versión antigua y por qué.
- **Prueba en una app:** instalar la versión en una app y comprobar que las clases y los componentes funcionan.
- **Skill `humanist`:** pedir a un agente una pantalla y mirar si usa solo lo que existe. También tras varios cambios de tokens,
  componentes o reglas.

## Cada tres meses

- **Dependencias:** `npm outdated` y `npm audit`. Las que pueden cambiar algo en las apps son Tailwind, React y `lucide-react`.
- **Storybook:** al subirlo hay que revisar su parche. Está explicado en [Pendientes](../PENDIENTES.md).
- **Accesibilidad:** recorrer los componentes con teclado y con un lector de pantalla, en light y en dark, con zoom al 200 %. Los tests
  no ven todo.
- **Documentación:** abrir cada página de Foundations y comprobar que lo que dice sigue siendo cierto.
- **[Decisiones](decisiones.md):** si alguna se incumple a menudo, revisar la decisión, no solo el incumplimiento.
