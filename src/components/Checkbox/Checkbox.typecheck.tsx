/** Restricciones de tipos de `Checkbox`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Checkbox } from "./Checkbox";

export const allowed = [
  <Checkbox label="Recibir recordatorios" name="reminders" defaultChecked />,
  <Checkbox aria-label="Seleccionar a Ana Ruiz" checked onChange={(event) => event.target.checked} />,
  <Checkbox aria-labelledby="ana" indeterminate checked={false} onChange={() => {}} />,
  <Checkbox label="Ninguno" value="none" exclusive />,
];

export const rejected = [
  // @ts-expect-error sin texto, necesita un nombre
  <Checkbox />,
  // @ts-expect-error con texto, el nombre ya es la etiqueta
  <Checkbox label="Asma" aria-label="Otro nombre" />,
  // @ts-expect-error una casilla obligatoria va en un CheckboxGroup
  <Checkbox label="Acepto el tratamiento" required />,
  // @ts-expect-error el error va en el grupo
  <Checkbox label="Asma" validation="error" />,
  // @ts-expect-error `checked` es sí o no: la selección parcial es `indeterminate`
  <Checkbox label="Asma" checked="indeterminate" />,
];
