/** Restricciones de tipos de los campos. No se ejecuta: lo comprueba `npm run typecheck`. */
import { InputFieldOptions } from "../InputFieldOptions/InputFieldOptions";
import { InputOtp } from "../InputOtp/InputOtp";
import { TextArea } from "../TextArea/TextArea";
import { InputField } from "./InputField";

const options = [{ value: "kg", label: "kg" }];

export const allowed = [
  <InputField label="Peso" unit="kg" inputMode="decimal" name="weight" />,
  <TextArea label="Nota" maxLength={500} />,
  <InputOtp label="Código" layout="3-3" />,
  <InputFieldOptions label="Peso" options={options} option="kg" onOptionChange={() => {}} optionsLabel="Unidad" />,
];

export const rejected = [
  // @ts-expect-error la etiqueta es obligatoria: el placeholder no la sustituye
  <InputField placeholder="Nombre" />,
  // @ts-expect-error para números, inputMode
  <InputField label="Peso" type="number" />,
  // @ts-expect-error solo none y error
  <InputField label="Peso" validation="warning" />,
  // @ts-expect-error el desplegable necesita un nombre
  <InputFieldOptions label="Peso" options={options} option="kg" onOptionChange={() => {}} />,
  // @ts-expect-error solo hay tres formas de agrupar
  <InputOtp label="Código" layout="4-2" />,
];
