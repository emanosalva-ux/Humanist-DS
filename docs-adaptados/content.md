# Contenido y tono de voz

Cómo escribe el producto: tono, trato, mayúsculas, formatos y tipos de mensaje. Aplica a todos los textos de la interfaz. El texto concreto de cada pantalla y sus variantes está en [`design/copy/`](../copy/README.md).

## Reglas de uso

### 1. Voz y tono

- **Claro y directo:** frases cortas, una idea por frase. El personal de salud trabaja con prisa y con información crítica.
- **Cercano pero profesional:** sin bromas, sin jerga técnica innecesaria y sin tecnicismos de sistemas ("error 500", "null").
- **Neutro y respetuoso:** nunca culpa al usuario ("Ingresaste un dato incorrecto" → "Revisa la fecha de nacimiento").

### 2. Trato: tú

- El producto tutea al usuario: "Escribe aquí", "Guarda los cambios", "Selecciona un paciente".
- El trato es el mismo en toda la interfaz; no se mezcla tú y usted.

### 3. Mayúsculas: estilo oración

- Solo la primera palabra y los nombres propios llevan mayúscula, en títulos, botones, etiquetas, pestañas, menús y valores de filtro.
- ✅ "Ir al registro de seguridad", "Historia clínica", "Persona mayor". ❌ "Ir Al Registro De Seguridad", "Historia Clínica".
- No se escriben palabras completas en mayúsculas ("CITA MÉDICA" → "Cita médica"), salvo siglas.
- **Excepción:** los títulos de sección del sidebar se escriben siempre en mayúsculas ("PYM").
- Los nombres propios siempre con mayúscula inicial: "Claudia Rodríguez", "El Rosario".

### 4. Botones y acciones

- Verbo en infinitivo y específico. Evita "Aceptar" u "OK" cuando la acción se puede nombrar.
- Una o dos palabras siempre que sea posible.

| Acción | Palabra | Ejemplo |
|---|---|---|
| Crear un registro nuevo | **Nuevo**, sin objeto | "Nuevo". El título del formulario sí nombra el objeto: "Nuevo paciente", "Nueva agenda" |
| Sumar una card dentro de un formulario o vista | **Agregar** + objeto | "Agregar antecedente" |
| Guardar un registro nuevo | **Guardar** | "Guardar" |
| Guardar la edición de un registro existente | **Guardar cambios** | "Guardar cambios". Al guardar, el botón pasa a **Guardado** y queda deshabilitado hasta el siguiente cambio |
| Descartar sin guardar | **Cancelar** | "Cancelar" |
| Eliminar algo de forma irreversible | **Eliminar** + objeto | "Eliminar agenda" (no "Cancelar agenda") |
| Exportar datos a un archivo | **Exportar** | "Exportar", "Exportar seleccionados" |

**Excepción (split button):** cuando el botón que abre el formulario de un registro nuevo es un split button, el botón dice lo mismo que la primera palabra de su opción en el menú del split button.

**Navegación:**

| Palabra | Cuándo |
|---|---|
| **Volver** | Salir de una pantalla y regresar a la anterior |
| **Atrás** / **Siguiente** | Moverse entre los pasos de un formulario |
| **Anterior** / **Siguiente** | Paginación de tablas y listados |

### 5. Etiquetas, placeholders y helpers

| Elemento | Para qué | Ejemplo |
|---|---|---|
| Etiqueta | Dice qué es el campo. Siempre visible | "Fecha de nacimiento" |
| Placeholder | Ejemplo o instrucción corta. Nunca reemplaza a la etiqueta | "DD/MM/AAAA", "Escribe aquí", "Buscar" |
| Helper | Explica el campo o informa del error | "Este campo es obligatorio" |

### 6. Mensajes de error

- Dicen qué pasó y cómo resolverlo, en ese orden y en una frase si es posible.
- Sin culpar al usuario ni usar signos de exclamación.
- ✅ "Este campo es obligatorio", "Paciente no encontrado. Revisa el número de documento".

### 7. Estados vacíos, confirmaciones y toasts

- **Estado vacío:** título (qué no hay) y descripción (qué puede hacer el usuario), con botón opcional. Ejemplo: "Aún no hay agendas" · "Crea la primera para empezar."
- **Confirmación:** siempre título en pregunta con la acción concreta, sin "¿Estás seguro…?", y descripción con la consecuencia. Los botones son el verbo de la acción y "Cancelar". Ejemplo: "¿Eliminar la agenda?" · "Esta acción no se puede deshacer." · "Eliminar" / "Cancelar".
- **Salir con cambios sin guardar:** "¿Salir sin guardar?" · "Si sales ahora, se perderán los datos que ingresaste." · "Salir" / "Cancelar".
- **Toast:** una frase corta en pasado sobre lo que ocurrió ("Cambios guardados").

Los textos recurrentes de cada situación están en la sección 11.

### 8. Formatos

| Tipo | Formato | Ejemplo |
|---|---|---|
| Fecha | DD/MM/AAAA. Nunca el mes en texto en datos | 06/11/2026 |
| Hora | 24 h, H:MM (sin cero inicial en la hora) | 8:30, 14:30 |
| Fecha y hora | DD/MM/AAAA, H:MM | 06/11/2026, 8:30 |
| Rango de fechas | Con raya (–), sin flechas | 10/08/2026–31/08/2026 |
| Periodo | Mes inicial–mes final y año | Enero–junio 2026 |
| Números | Punto para miles, coma para decimales | 1.234,56 |
| Cifras abreviadas (gráficos) | "mil" y "M", con coma decimal | 200 mil, 1,2 M |
| Porcentaje | Número, espacio y % | 50 % |
| Moneda | $, espacio y número, sin decimales | $ 17.000 |
| Unidades | Número, espacio y unidad | 70 kg, 36,5 °C, 2 MB |
| Documento de identidad | Tipo, espacio y número con puntos de miles | CC 1.032.568.998 |
| Rangos numéricos | Con raya y sin espacios | 10–150 |

### 9. Puntuación

- Sin punto final en botones, etiquetas, títulos, opciones de menú, placeholders ni helpers de una sola frase ("Este campo es obligatorio").
- Con punto final en textos de varias frases (descripciones, estados vacíos, mensajes largos).
- Signos de apertura y cierre en preguntas y exclamaciones (`¿…?`, `¡…!`), aunque las exclamaciones se evitan.

### 10. Terminología

Términos que se escriben siempre igual en toda la interfaz. Construido con los textos de las épicas EP-02, EP-03, EP-05 y EP-06; se amplía a medida que se diseñan nuevas funcionalidades.

#### Personas y módulos

| Usar | No usar | Nota |
|---|---|---|
| Paciente | Usuario, cliente | La persona atendida. "Usuario" es quien usa el sistema. Excepción: "Tipo de usuario" como término normativo de afiliación |
| Médico | Personal médico | Persona. "Médico general" es un rol; "Medicina general" es una especialidad |
| Módulo | Sección, app | Cada área principal del rail de navegación |
| Ajustes | Configuración | Ajustes de un módulo ("Ajustes de PyM"). Se prefiere por ser más corto. Excepción: "Configuración de espacio" conserva su nombre |
| Registro de seguridad | Registro de acciones, auditoría, log | Historial de quién cambió qué |

#### Historia clínica y atención

| Usar | No usar | Nota |
|---|---|---|
| Historia clínica | Historial, HC | Sin abreviar en la interfaz. Los identificadores pueden conservar su prefijo (HC-004518) |
| Atención | Consulta (como término general) | El encuentro clínico en general |
| Consulta médica | — | Un tipo de atención |
| Teleconsulta | Tele consulta | En una sola palabra |
| Antecedente | — | Tipos: Patológicos, Quirúrgicos, Hospitalizaciones, Traumáticos |
| Datos personales | Información personal, Información del paciente | Sección de datos del paciente |
| Correo electrónico | E-mail | |
| Sexo / Género | — | Son campos distintos y no se intercambian |

#### Agenda y citas

| Usar | No usar | Nota |
|---|---|---|
| Agenda | Jornada, jornada médica, calendario | "Asignar agenda", "Nueva agenda" |
| Agenda médica | Calendario, citas | Nombre de la pantalla |
| Agendar cita | Reservar cita, programar cita | |
| Reagendar cita | Reprogramar | Estado: "Reagendada" |
| Bloquear / Desbloquear agenda | Habilitar / Deshabilitar agenda | Estados: Disponible / Bloqueado |
| Admitir paciente | — | Acción de admisión |
| Motivo de negación | — | Razón que se registra al negar un servicio en admisiones. Catálogo en Ajustes > Gestión de citas. Pendiente: si se unifica con "Causa" (ver `PENDIENTES.md`) |

#### Estados

| Contexto | Valores |
|---|---|
| Registro | Activo · Inactivo (acción: Activar / Desactivar). "Deshabilitado" se reserva para controles de la interfaz |
| Flujo de trabajo | Sin empezar · En progreso · En revisión · Completado |
| Cita | Confirmada · En espera · Atendida · Reagendada · Incumplida · Cancelada |
| Actividad o brecha de un paciente | Al día · Pendiente · Vencida · No aplica |
| Meta | Alcanzada · Sobrecumplida · Por debajo |
| Nota clínica | Borrador · Vigente |
| Resultado de una acción (registro de seguridad) | Exitoso · Fallido |

#### PyM y metas

| Usar | No usar | Nota |
|---|---|---|
| Meta | — | El objetivo que se quiere alcanzar |
| Indicador | — | Cómo se mide el cumplimiento de una meta |
| Actividad | — | La acción clínica que se registra |
| Brecha | — | Actividad pendiente de un paciente frente a su ruta de atención ("Brecha de tamizaje RIAS") |
| Sobrecumplida | Sobre-cumplida | En una sola palabra |

#### Acciones generales

| Usar | No usar | Nota |
|---|---|---|
| Buscar | Encontrar | "Filtrar" se reserva para los filtros |
| Seleccionar | Elegir, escoger | "Seleccionar fecha" |
| Exportar | Descargar, bajar | Sacar datos del sistema a un archivo |
| Desactivar | Eliminar, Anular | Pasa un registro a Inactivo y lo conserva para los históricos. "Eliminar" se reserva para el borrado irreversible |

#### Siglas

Se escriben siempre igual y, la primera vez que aparecen en una pantalla, tienen una explicación accesible (tooltip o texto de ayuda).

| Sigla | Forma correcta | Significado |
|---|---|---|
| PyM | PyM (nunca PYM, salvo en los títulos de sección del sidebar) | Promoción y mantenimiento |
| EPS | EPS | Entidad promotora de salud |
| IPS | IPS | Institución prestadora de servicios de salud |
| RIAS | RIAS | Rutas integrales de atención en salud |
| CUPS | CUPS | Clasificación única de procedimientos en salud |
| CIE-10 | CIE-10 | Clasificación internacional de enfermedades |
| ADRES | ADRES | Administradora de los recursos del sistema de salud |
| Sisbén | Sisbén | Sistema de identificación de potenciales beneficiarios |
| RDA | RDA | Resumen digital de atención: documento electrónico estandarizado con los datos clínicos más importantes de una atención (consulta, urgencia u hospitalización), que se comparte en el sistema de interoperabilidad de la historia clínica electrónica |
| RETHUS | RETHUS | Registro único nacional del talento humano en salud |

### 11. Copys recurrentes

Textos que se repiten en varias pantallas. Se usan tal cual, cambiando solo el objeto (paciente, agenda, cita…). Los botones salen de la regla 4 y las descripciones llevan punto final (regla 9). Los textos del sistema no nombran al producto ni usan "nosotros": se redactan de forma directa o impersonal.

#### Errores de campo (helper)

| Situación | Copy |
|---|---|
| Campo obligatorio vacío | Este campo es obligatorio |
| Formato inválido | Revisa el formato. Ejemplo: DD/MM/AAAA |
| Fecha fuera de rango | La fecha no puede ser posterior a hoy |
| Valor duplicado | Ya existe un paciente con este documento |
| Mínimo o máximo | Escribe entre 10 y 150 caracteres |

#### Errores de sistema

| Situación | Copy |
|---|---|
| Fallo al cargar datos | No se pudo cargar la información. Intenta de nuevo |
| Fallo al guardar | No se guardaron los cambios. Intenta de nuevo |
| Sin conexión | Sin conexión. Los cambios se guardarán cuando vuelva |
| Sin conexión (la acción no se guarda para después) | Sin conexión. Revisa tu red e intenta de nuevo |
| Fallo al exportar | No se pudo exportar. Intenta de nuevo |
| Sin permiso | No tienes permiso para esta acción. Consulta con el administrador |
| Sesión expirada | Tu sesión expiró. Inicia sesión de nuevo |
| Página no encontrada | No se encontró esta página |

No se nombran los botones en el texto ("Reintentar", "Volver"): la acción disponible ya se ve en pantalla.

#### Estados vacíos

Formato: título, descripción y botón opcional, centrados.

| Situación | Título | Descripción |
|---|---|---|
| Sin registros | Aún no hay agendas | Crea la primera para empezar. |
| Falta un filtro previo | Selecciona una ciudad para ver la agenda | Para ver las agendas disponibles, primero selecciona una ciudad. |
| Búsqueda sin resultados | No hay resultados | Prueba con otra búsqueda o cambia los filtros. |
| Gráfico sin datos | No hay datos para mostrar | Cambia el periodo para ver la información. |

#### Confirmaciones

Formato: título en pregunta y descripción. Botones: el verbo de la acción y "Cancelar".

| Situación | Título | Descripción |
|---|---|---|
| Eliminar | ¿Eliminar la agenda? | Esta acción no se puede deshacer. |
| Salir sin guardar | ¿Salir sin guardar? | Si sales ahora, se perderán los datos que ingresaste. |
| Salir de un flujo | ¿Salir sin agendar la cita? | Si sales ahora, se perderán los datos que ingresaste. |
| Bloquear | ¿Bloquear la agenda? | Los pacientes no podrán agendar citas en ella. |

#### Toasts de éxito

| Situación | Copy |
|---|---|
| Guardado | Cambios guardados |
| Creado | Paciente creado |
| Eliminado | Agenda eliminada |
| Desactivado | Agenda desactivada |
| Exportado | Exportación lista |

#### Carga y progreso

| Situación | Copy |
|---|---|
| Cargando | Cargando… |
| Guardando | Guardando… |
| Exportando | Exportando… |
| Proceso en segundo plano | Se está procesando la solicitud. Puede tardar unos minutos |

#### Tooltips del rail de navegación

Cada botón de módulo del `Sidebar/Rail` muestra un tooltip con el nombre del módulo al que lleva, en estilo oración y sin punto final. No se usa la flecha (↴) que aparece en el nombre de las capas en Figma.

| Botón | Tooltip |
|---|---|
| Agenda médica y admisiones | Agenda médica y admisiones |
| Historia clínica | Historia clínica |
| Cumplimiento de metas PyM | Cumplimiento de metas PyM |
| Convenios y contratos | Convenios y contratos |
| Farmacia | Farmacia |
| Financiera | Financiera |

Los tooltips que dependen de la pantalla (por ejemplo, los de PyM y metas) se definen en el copy de cada módulo (`design/copy/`).

## Tokens relacionados

No aplica: el contenido no usa tokens. La tipografía de cada texto está en [typography.md](typography.md).

## Do / Don't

- ✅ "Nuevo" · "Guardar" · "Guardar cambios" (al editar). ❌ "Aceptar", "Nuevo paciente" o "Nueva cita" en el botón de crear.
- ✅ "¿Eliminar la agenda?". ❌ "¿Estás seguro de cancelar la agenda?" cuando la acción elimina.
- ✅ "Este campo es obligatorio". ❌ "¡Error! Dato inválido".
- ✅ "06/11/2026, 8:30". ❌ "6 de noviembre de 2026 - 8:30", "11/06/2026 8:30 AM".
- ✅ "50 %", "2 MB", "120 kg". ❌ "50%", "2MB", "120kg".
- ❌ Usar el placeholder como única etiqueta del campo.
