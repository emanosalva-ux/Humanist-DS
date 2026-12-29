# Ejemplo de `docs/ux/<funcionalidad>.md`

Copia la estructura, no el contenido: la historia, las reglas y los datos son inventados. Todo lo que va debajo de la línea es el archivo.

---

# Reagendar cita

- **Épica:** Gestión de citas
- **Estado:** Borrador
- **Preguntas:** [01-reagendar-cita](preguntas/gestion-de-citas/01-reagendar-cita.md) · Pendiente

## 1. Objetivo

Quien trabaja en admisiones cambia la fecha de una cita mientras habla por teléfono con el paciente. Necesita ver los horarios libres sin perder los datos de la cita.

## 2. Historias

| Historia | Título |
|---|---|
| 101 | Reagendar una cita confirmada |

## 3. Flujos

```mermaid
flowchart LR
  A([Inicio]) --> B[Detalle de la cita]
  B --> C{¿Se puede reagendar?}
  C -- Sí --> D[Reagendar cita]
  C -- No --> B
  D --> E{¿Se guardó?}
  E -- Sí --> F([Fin])
  E -- No --> D
```

1. Desde el detalle de la cita, elige «Reagendar cita». Solo aparece si la cita se puede reagendar.
2. Elige un horario nuevo y guarda.
3. Si se guarda, vuelve al detalle, con la fecha nueva. Si falla, sigue en la pantalla.
4. Si cancela, vuelve al detalle sin cambios.

## 4. Pantallas

### Reagendar cita

- **Propósito:** elegir un horario nuevo.
- **Datos, por importancia:** paciente, fecha y hora actuales, médico, horarios libres.
- **Acciones:** «Guardar cambios» y «Cancelar».

## 5. Estados

### Reagendar cita

| Estado | Cuándo ocurre | Cómo se resuelve | Qué se ve | Texto |
|---|---|---|---|---|
| Normal | Hay horarios libres | Se dibuja | Datos de la cita y lista de horarios | — |
| Carga | Se piden los horarios | Patrón: Skeleton loading | — | — |
| Vacío | No quedan horarios libres | Reportar a diseño: falta el patrón | — | — |
| Error al cargar | Fallan los horarios | Reportar a diseño: falta el patrón | — | — |
| Error al guardar | Otra persona ocupó el horario | Reportar a analistas: la historia no dice qué pasa | — | — |
| Sin permiso | — | No aplica: la acción no aparece | — | — |
| Éxito | Se guardó | No se cubre por ahora | — | — |

## 6. Piezas

- **Existen:** Heading, Text, Button, RadioButtonGroup.
- **Faltan:** Skeleton, para la carga.

## 7. Accesibilidad

- **Foco:** al abrir, en el título. Al guardar o cancelar, vuelve a «Reagendar cita», en el detalle.
- **Se anuncia:** que los horarios cargan y si el cambio falló.

## 8. Criterios de aceptación

- [ ] «Reagendar cita» solo aparece en citas que se pueden reagendar (101).
- [ ] Al guardar, el detalle muestra la fecha nueva (101).
