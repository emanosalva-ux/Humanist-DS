/** Restricciones de tipos de `CheckboxGroup`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Checkbox } from "../Checkbox/Checkbox";
import { CheckboxGroup } from "./CheckboxGroup";

const options = <Checkbox label="Asma" value="asthma" />;

export const allowed = [
  <CheckboxGroup label="Antecedentes" defaultValue={["asthma"]}>{options}</CheckboxGroup>,
  <CheckboxGroup label="Antecedentes" value={[]} onValueChange={(value) => value.includes("asthma")} required>{options}</CheckboxGroup>,
];

export const rejected = [
  // @ts-expect-error la etiqueta es obligatoria
  <CheckboxGroup>{options}</CheckboxGroup>,
  // @ts-expect-error el valor es una lista
  <CheckboxGroup label="Antecedentes" value="asthma">{options}</CheckboxGroup>,
  // @ts-expect-error no hay solo lectura
  <CheckboxGroup label="Antecedentes" readOnly>{options}</CheckboxGroup>,
];
