/** Restricciones de tipos de `RadioButtonGroup`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { RadioButtonGroup } from "./RadioButtonGroup";
import { RadioButtonItem } from "./RadioButtonItem";

const options = <RadioButtonItem label="Presencial" value="in-person" />;

export const allowed = [
  <RadioButtonGroup label="Modalidad" defaultValue="in-person">{options}</RadioButtonGroup>,
  <RadioButtonGroup label="Modalidad" value={null} onValueChange={(value) => value.trim()}>{options}</RadioButtonGroup>,
];

export const rejected = [
  // @ts-expect-error la etiqueta es obligatoria
  <RadioButtonGroup>{options}</RadioButtonGroup>,
  // @ts-expect-error solo se elige una
  <RadioButtonGroup label="Modalidad" value={["in-person"]}>{options}</RadioButtonGroup>,
  // @ts-expect-error la opción necesita un valor
  <RadioButtonItem label="Presencial" />,
  // @ts-expect-error la opción necesita un texto
  <RadioButtonItem value="in-person" aria-label="Presencial" />,
  // @ts-expect-error lo elegido lo decide el grupo
  <RadioButtonItem label="Presencial" value="in-person" checked />,
];
