# Decisiones

Qué se decidió en Humanist y por qué, para no volver a discutirlo sin datos nuevos. Aquí va el motivo; la regla está en la página
enlazada.

## Cómo se anota una

Se añade arriba de la tabla si alguien podría preguntar «¿por qué no se hizo de otra forma?». Si una decisión cambia, se escribe una
nueva que diga cuál sustituye; la anterior no se borra.

## Registro

| Fecha | Decisión | Por qué | Dónde está la regla |
|---|---|---|---|
| 25/12/2026 | Un componente es `beta`, `stable` o `deprecated` | Quien lo usa sabe cuánto puede cambiar | [Componentes](componentes.md#ciclo-de-vida) |
| 25/12/2026 | Los tests de las stories se ejecutan al terminar cada componente, no en GitHub en cada push | Es entonces cuando pueden fallar | [Contributing](../src/stories/Contributing.mdx) |
| 25/12/2026 | Las introducciones de las páginas se quedan breves, y Catalog, Radius y Opacity no tienen | Es así a propósito: no hay que completarlas | — |
| 25/12/2026 | Las capas van en este orden, de abajo arriba: cabecera fija, sheet y modal, menú y popover, toast, tooltip | Un menú abierto dentro de un modal tiene que verse, y un aviso no puede quedar tapado | [Layers](../src/stories/foundations/Layers.mdx) |
| 25/12/2026 | Las capas son tokens semánticos sin primitivo, y dos se llaman como su componente (`toast`, `tooltip`) | Cada número se usa una vez y solo importa el orden. Son niveles de un orden común, no medidas de un componente | [Tokens](tokens.md#cómo-se-añade-un-token) |
| 25/12/2026 | `border-on-color` es igual en light y en dark | El fondo de marca y los de estado no cambian con el tema, así que su borde tampoco | [Colors](../src/stories/foundations/Colors.mdx) |
| 25/12/2026 | Un atajo de fila vale solo con el foco en ella o con su menú abierto | Las teclas de una letra se disparan sin querer al escribir o al dictar por voz (WCAG 2.1.4) | [Hotkeys](../src/stories/guides/Hotkeys.mdx) |
| 25/12/2026 | Exportar usa `Shift+E`, no `Ctrl+Enter` | `Ctrl+Enter` suele enviar formularios | [Hotkeys](../src/stories/guides/Hotkeys.mdx) |
| 25/12/2026 | `tabular-nums` en columnas de números y en cifras que cambian | Alinea las cifras y evita que se muevan | [Typography](../src/stories/foundations/Typography.mdx) |
| 25/12/2026 | La opacidad primitiva se llama `alpha-N`, no `opacity-N` | `opacity-50` es también una clase de Tailwind que no se usa: con el mismo nombre se confundían. Se probó y se volvió atrás | [Tokens](tokens.md#primitivos) |
| 25/12/2026 | El modo sigue la preferencia del sistema y es de toda la página | Un contenedor no debe poder cambiar de modo por su cuenta | [Getting started](../src/stories/GettingStarted.mdx) |
| 25/12/2026 | Las clases ajenas se avisan con un comando, no se bloquean | Tailwind acepta números y valores sueltos aunque no estén en el tema, y no se pueden quitar | [Getting started](../src/stories/GettingStarted.mdx) |
| 25/12/2026 | Al lado de un botón `primary` va siempre un `tertiary` | La acción principal destaca sin competir con la otra | [Button](../src/components/Button/Button.mdx) |
| 25/12/2026 | La terminología sale del sistema de diseño | La manejan los analistas de negocio | [Pendientes](../PENDIENTES.md) |
| 24/12/2026 | Los tokens usan solo los tipos del estándar DTCG | Distintas herramientas pueden leer los mismos archivos | [Tokens](tokens.md#tipos) |
| 24/12/2026 | `theme.css` se genera desde los JSON | Hay una sola fuente y no se desajusta | [Tokens](tokens.md) |
| 19/12/2026 | No hay tokens para un solo componente | Lo propio de un componente se resuelve dentro de él, y la lista de tokens no crece sin control | [Tokens](tokens.md#lo-que-no-se-hace) |
| 19/12/2026 | Se instala desde GitHub con un tag de versión | La app fija una versión exacta | [Getting started](../src/stories/GettingStarted.mdx) |
