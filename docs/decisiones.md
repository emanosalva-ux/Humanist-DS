# Decisiones

Qué se decidió en Humanist y por qué, para no volver a discutirlo sin datos nuevos. Aquí va el motivo; la regla está en la página
enlazada.

## Cómo se anota una

Se añade arriba de la tabla si alguien podría preguntar «¿por qué no se hizo de otra forma?». Si una decisión cambia, se escribe una
nueva que diga cuál sustituye; la anterior no se borra.

## Registro

| Fecha | Decisión | Por qué | Dónde está la regla |
|---|---|---|---|
| 30/12/2026 | Mientras una acción se ejecuta, el botón se deshabilita y la carga se muestra en la pantalla. Sustituye a la del 27/12/2026, que no lo deshabilitaba | Evita que la acción se repita al volver a pulsar. El estado de carga en la pantalla dice qué está pasando | [Button](../src/components/Button/Button.mdx) |
| 29/12/2026 | El sistema se construye con atomic design. El nivel ordena el trabajo, pero no va en nombres, carpetas ni Storybook | Un cambio en una pieza llega a todo lo que la usa. Storybook agrupa por función porque quien busca un componente sabe para qué lo quiere, no su nivel | [Componentes](componentes.md#atomic-design) |
| 29/12/2026 | `Avatar` muestra una sola letra en todos los tamaños, la de los nombres | Es igual en `xs`, en los demás tamaños y en `AvatarGroup`. El nombre va al lado, así que no hacen falta dos | [Avatar](../src/components/Avatar/Avatar.mdx) |
| 29/12/2026 | Los estados que cubre un patrón no se dibujan en Paper: se añaden al programar. Si no hay patrón, la pantalla se bloquea y se reporta a diseño o a los analistas | Son casi iguales en todas las pantallas. Resueltos en cada una, acabarían siendo distintos | [Patterns](../src/stories/patterns/Introduction.mdx) |
| 29/12/2026 | La skill `humanist` se divide en siete: una base común y seis por tarea, de diseño y de frontend. Se copian todas juntas en la app, sin plugin | Cada agente carga solo lo que necesita. Copiadas, las recibe todo el equipo con el repositorio y sirven también en Codex; un plugin lo instala cada persona | [AI agents](../src/stories/AIAgents.mdx) |
| 28/12/2026 | El color de `Avatar` sale del identificador de la persona, entre seis colores. El gris queda para el «+N» de `AvatarGroup` | La misma persona se reconoce en todas las pantallas. Quitar un color después cambiaría el de casi todas | [Avatar](../src/components/Avatar/Avatar.mdx) |
| 28/12/2026 | Hay un grupo de componentes más, People. Amplía la lista del 27/12 | `Avatar` no es un estado, un texto ni un icono | [Componentes](componentes.md#documentación-del-componente) |
| 28/12/2026 | `AvatarGroup` recibe una lista de datos, no elementos `Avatar` | El tamaño, las iniciales, el «+N» y los nombres salen siempre bien | [AvatarGroup](../src/components/AvatarGroup/AvatarGroup.mdx) |
| 28/12/2026 | Una casilla suelta no tiene error ni obligatorio: va en un `CheckboxGroup` de una opción | Hay una sola forma de mostrar el error, y no se repiten props | [Checkbox](../src/components/Checkbox/Checkbox.mdx) |
| 28/12/2026 | «Ninguna» la resuelve `CheckboxGroup`, con `exclusive` | Si cada app lo programa, alguna dejará guardar «Diabetes» y «Ninguna» a la vez | [CheckboxGroup](../src/components/CheckboxGroup/CheckboxGroup.mdx) |
| 28/12/2026 | Un grupo de opciones no trae nada marcado al abrir un registro nuevo | La respuesta tiene que ser de la persona, no del formulario | [RadioButtonGroup](../src/components/RadioButtonGroup/RadioButtonGroup.mdx) |
| 28/12/2026 | `Switch` muestra su explicación (`caption`) a la vista, a diferencia de los campos, que la llevan en `info` | Su efecto es inmediato: hay que leer la consecuencia antes de pulsar | [Switch](../src/components/Switch/Switch.mdx) |
| 29/12/2026 | `bg-track` se crea aunque solo lo use `Switch`, con un gris nuevo, `neutral-150`, en light | Nombra una función, la pista de un control, y servirá para otros, como una barra de desplazamiento. `neutral-100` no se veía deshabilitado y `neutral-200` era demasiado oscuro | [Switch](../src/components/Switch/Switch.mdx) |
| 29/12/2026 | El círculo de `Switch` es siempre blanco, sin sombra ni hover. Apagada, la pista es `bg-track`. No lleva borde en ningún estado. Deshabilitado, solo se atenúa el control, no el texto. Sustituye al círculo gris y al borde del 28/12/2026 | Se buscaba un aspecto más limpio, aunque en light, apagado, ni la pista ni el círculo llegan a 3:1. Con `bg-surface` la pista casi no se notaba. El texto deshabilitado se tiene que poder leer | [Switch](../src/components/Switch/Switch.mdx) |
| 28/12/2026 | La opción elegida de `SegmentedButton` lleva `border-brand` | El fondo y la sombra solos no llegan a 3:1, y en dark parece hundida | [SegmentedButton](../src/components/SegmentedButton/SegmentedButton.mdx) |
| 28/12/2026 | `SegmentedButton` es un grupo de radios, no un `tablist`: las flechas eligen | Cambia la vista del mismo contenido, sin un panel por opción | [SegmentedButton](../src/components/SegmentedButton/SegmentedButton.mdx) |
| 28/12/2026 | En `Tabs`, las flechas solo mueven el foco; se elige con `Enter` o `Espacio` | Cada panel suele pedir datos: pasar por encima no debe cargarlos | [Tabs](../src/components/Tabs/Tabs.mdx) |
| 28/12/2026 | Las pestañas que no caben pasan a otra línea, sin scroll horizontal | El scroll esconde pestañas, y solo se admite en tablas y gráficos | [Tabs](../src/components/Tabs/Tabs.mdx) |
| 27/12/2026 | Las stories usan el formato CSF 4 | El editor avisa mejor de los errores en props y ejemplos. `npm run build:components` las lee sin abrir un navegador, con un `preview` reducido | [Componentes](componentes.md#documentación-del-componente) |
| 27/12/2026 | Las skills y el servidor MCP de Storybook no se instalan; de ellas solo se usa la revisión de stories | Las skills contradicen reglas nuestras, como el `title` obligatorio, y el servidor repite parte del nuestro | [Contributing](../src/stories/Contributing.mdx) |
| 27/12/2026 | Si una acción tarda, se muestra un estado de carga en la pantalla en vez de deshabilitar el botón. El campo de `InputOtp` sí se deshabilita mientras se comprueba el código | Un botón apagado no dice qué está pasando | [Button](../src/components/Button/Button.mdx) |
| 27/12/2026 | El nombre de un `IconButton` y los textos cortados salen en un tooltip, sin que la app lo ponga | El `title` del navegador no llega al teclado ni al dedo | [Tooltip](../src/components/Tooltip/Tooltip.mdx) |
| 27/12/2026 | Un campo de solo lectura se ve deshabilitado y no recibe el foco. El texto va en su color normal | Decisión de diseño. El gris de deshabilitado no llega al contraste mínimo, y aquí hay un dato que leer | [InputField](../src/components/InputField/InputField.mdx) |
| 27/12/2026 | Si no hay dato, no se muestra nada en su lugar | Decisión de diseño | [Text](../src/components/Text/Text.mdx) |
| 27/12/2026 | En los campos, `helper` es solo el mensaje de error; la explicación va en `info`, en un tooltip junto a la etiqueta | El formulario queda más limpio, y un texto bajo el campo significa siempre un error | [InputField](../src/components/InputField/InputField.mdx) |
| 27/12/2026 | El borde de los campos se queda en `border-default`, aunque no llega al 3:1 de WCAG (1.4.11) | Se revisó y se prefiere el borde suave. Es un incumplimiento conocido, no un descuido | [InputField](../src/components/InputField/InputField.mdx) |
| 27/12/2026 | `Badge` es una píldora con `rounded-lg`, no `rounded-2xs` ni `rounded-full` | Sigue el diseño. `rounded-full` es el 100 % y daría un óvalo | [Radius](../src/stories/foundations/Radius.mdx) |
| 27/12/2026 | `font-semibold` vale también para los badges, en `xs` y `sm` | Es un texto corto y pequeño sobre color, como el de un botón | [Typography](../src/stories/foundations/Typography.mdx) |
| 27/12/2026 | `Badge` no lleva ×: quitar un filtro es otro componente, `BadgeFilter` | Una × que no responde al clic confunde | [Badge](../src/components/Badge/Badge.mdx) |
| 27/12/2026 | El divisor es un componente (`Divider`), no un borde | Lo usan varios componentes, y así la línea y lo que dice el lector de pantalla son siempre iguales | [Divider](../src/components/Divider/Divider.mdx) |
| 27/12/2026 | Ir al registro de seguridad no tiene atajo | Decisión de diseño | [Hotkeys](../src/stories/guides/Hotkeys.mdx) |
| 27/12/2026 | Los componentes se agrupan por para qué sirven: Actions and navigation, Form fields, Layout and structure, Status and feedback, y Text and icons | La lista suelta crece y cuesta encontrar uno | [Componentes](componentes.md#documentación-del-componente) |
| 27/12/2026 | `ContextualMenu` es el menú por defecto | Es el que más se repite en las pantallas | [ContextualMenu](../src/components/ContextualMenu/ContextualMenu.mdx) |
| 27/12/2026 | El menú de acciones (`ContextualMenu`) y la lista de un desplegable son componentes distintos, con el mismo aspecto | Un lector de pantalla anuncia y maneja distinto ejecutar una acción y elegir un valor | [ContextualMenu](../src/components/ContextualMenu/ContextualMenu.mdx) |
| 26/12/2026 | La propuesta de un componente es el spec de la skill Handoff, y su página tiene las mismas secciones, sin las que no apliquen | Lo que se aprueba es lo que se documenta, sin escribir de más | [Componentes](componentes.md#secciones-de-la-página) |
| 26/12/2026 | `TextArea` deja pasarse de `maxLength` y lo avisa | Cortar el texto al pegar puede perder parte de una nota clínica sin que nadie lo note | [TextArea](../src/components/TextArea/TextArea.mdx) |
| 26/12/2026 | `InputOtp` es un solo `input` con seis casillas dibujadas, no seis `input` | El código se pega de una vez, el móvil lo ofrece y el lector de pantalla lee un campo | [InputOtp](../src/components/InputOtp/InputOtp.mdx) |
| 26/12/2026 | `InputFieldOptions` usa el desplegable del navegador | Son pocas opciones y cortas, y ya funciona con teclado, lector de pantalla y móvil | [InputFieldOptions](../src/components/InputFieldOptions/InputFieldOptions.mdx) |
| 26/12/2026 | `InputField` no acepta `type="number"` | La rueda del mouse puede cambiar el valor sin querer. Se usa `inputMode` | [InputField](../src/components/InputField/InputField.mdx) |
| 26/12/2026 | Los iconos sueltos van en el componente `Icon`, y su página sustituye a Foundations/Iconography | El tamaño, el color y si se anuncia los decide el componente, no cada pantalla | [Icon](../src/components/Icon/Icon.mdx) |
| 26/12/2026 | Foundations agrupa páginas en carpetas: Scale (Spacing, Sizing, Breakpoints), Border (Width, Radius) y Effects (Shadows, Layers, Motion, Opacity) | Tenía demasiadas páginas sueltas en el menú | — |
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
