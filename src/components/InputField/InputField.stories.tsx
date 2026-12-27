import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { InputFieldOptions } from "../InputFieldOptions/InputFieldOptions";
import { InputOtp } from "../InputOtp/InputOtp";
import { TextArea } from "../TextArea/TextArea";
import { InputField } from "./InputField";


const meta = preview.meta({
  title: "Components/Form fields/InputField",
  component: InputField,
  parameters: {
    docs: { description: { component: "Recoge un dato corto, de una línea: un nombre, un correo o un peso." } },
  },
  args: { label: "Nombre", info: "Como aparece en el documento de identidad.", placeholder: "Escribe aquí" },
  argTypes: {
    label: { control: "text", description: "Qué es el campo. Siempre visible. Obligatoria.", table: { type: { summary: "string" } } },
    required: { control: "boolean", description: "Obligatorio: añade el asterisco y lo avisa a los lectores de pantalla. La app comprueba si está vacío.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    info: { control: "text", description: "Explica el campo en un tooltip, desde un icono junto a la etiqueta.", table: { type: { summary: "string" } } },
    showInfo: { control: "boolean", description: "Muestra el icono de información. Necesita `info`.", table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } } },
    helper: { control: "text", description: "El mensaje de error, bajo el campo: qué pasó y cómo corregirlo. Solo se ve con `validation=\"error\"`.", table: { type: { summary: "string" } } },
    validation: { control: "select", options: ["none", "error"], description: "Resultado de la validación.", table: { type: { summary: "none | error" }, defaultValue: { summary: "none" } } },
    disabled: { control: "boolean", description: "Deshabilitado: no se puede escribir ni enfocar.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    readOnly: { control: "boolean", description: "Solo lectura: se ve deshabilitado y no se puede enfocar, pero el dato se envía con el formulario.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    placeholder: { control: "text", description: "Ejemplo o instrucción corta. No sustituye a la etiqueta.", table: { type: { summary: "string" } } },
    unit: { control: "text", description: "Unidad de medida, al final del campo.", table: { type: { summary: "string" } } },
    type: {
      control: "select",
      options: ["text", "email", "tel", "url", "password"],
      description: "Tipo de contenido: cambia el teclado del móvil y lo que ofrece el navegador. Para números, `inputMode`.",
      table: { type: { summary: "text | email | tel | url | password" }, defaultValue: { summary: "text" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <div className="max-w-80">
          <Story />
        </div>
      </div>
    ),
  ],
});

export const Default = meta.story();

/** Con unidad de medida. */
export const Unit = meta.story({ args: { label: "Peso", info: "Se usa para calcular la dosis de los medicamentos.", unit: "kg", inputMode: "decimal", placeholder: "70,5" } });

/** Vacío y con un dato que hay que corregir. */
export const Error = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      <InputField label="Nombre" info="Como aparece en el documento de identidad." required validation="error" helper="Este campo es obligatorio" placeholder="Escribe aquí" />
      <InputField label="Correo" info="Ahí enviamos los resultados." type="email" defaultValue="ana@correo" validation="error" helper="Escribe el correo completo, como ana@correo.com" />
    </div>
  ),
});

/** Deshabilitado, vacío y con un dato. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      <InputField label="Nombre" info="Como aparece en el documento de identidad." disabled placeholder="Escribe aquí" />
      <InputField label="Peso" info="Se usa para calcular la dosis de los medicamentos." disabled unit="kg" defaultValue="70,5" />
    </div>
  ),
});

/** Se ve deshabilitado, con el texto en su color normal. No se puede enfocar. */
export const ReadOnly = meta.story({ args: { label: "Número de historia", info: undefined, readOnly: true, defaultValue: "1032456789" } });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story();

/** Alto, foco, textos unidos al campo y clic en la caja. No sale en la barra lateral ni en la página. */
export const TestInputField = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { onChange: fn() },
  render: (args) => (
    <div>
      <InputField {...args} label="Peso" required unit="kg" helper="En ayunas" info="Se usa para calcular la dosis." />
      <InputField label="Talla" validation="error" helper="Revisa la talla" />
      <InputField label="Edad" disabled />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText("Peso");
    const info = canvas.getByRole("button", { name: "Más información sobre Peso" });
    const box = input.parentElement!;
    await expect(box.offsetHeight).toBe(36);
    // Sin error, `helper` no se ve.
    await expect(canvas.queryByText("En ayunas")).toBeNull();
    await expect(input).toHaveAttribute("aria-required", "true");
    await expect(input).toHaveAccessibleDescription("kg");
    await expect(info).toHaveAccessibleDescription("Se usa para calcular la dosis.");
    await expect([info.offsetWidth, info.offsetHeight]).toEqual([24, 24]);
    // El icono no cambia el alto de la etiqueta: 20 px y 8 de separación.
    await expect(box.offsetTop - box.parentElement!.offsetTop).toBe(28);
    await userEvent.tab();
    await expect(info).toHaveFocus();
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(box).outlineWidth).toBe("2px");
    await userEvent.type(input, "70");
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await userEvent.tab();
    await expect(getComputedStyle(box).outlineStyle).toBe("none");
    await userEvent.click(box.querySelector("span")!);
    await expect(input).toHaveFocus();
    await expect(canvas.getByLabelText("Talla")).toBeInvalid();
    await expect(canvas.getByLabelText("Talla")).toHaveAccessibleDescription("Revisa la talla");
    await expect(canvas.getByLabelText("Edad")).toBeDisabled();
  },
});

/** Solo lectura: ni el mouse, ni la etiqueta ni el teclado ponen el cursor dentro. No sale en la barra lateral ni en la página. */
export const TestReadOnly = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex flex-col gap-6">
      <InputField label="Historia" readOnly defaultValue="1032456789" unit="HC" />
      <InputFieldOptions label="Peso" readOnly defaultValue="70" options={[{ value: "kg", label: "kg" }]} option="kg" onOptionChange={() => {}} optionsLabel="Unidad" />
      <InputOtp label="Código" readOnly defaultValue="428615" />
      <TextArea label="Nota" readOnly showMicrophone defaultValue={"Control de crecimiento y desarrollo.\n".repeat(10)} />
      <button type="button">Después</button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const name of ["Historia", "Peso", "Código", "Nota"]) {
      const control = canvas.getByLabelText<HTMLInputElement>(name);
      const { value } = control;
      await userEvent.click(control);
      await userEvent.click(control.parentElement!);
      await userEvent.click(canvas.getByText(name));
      await userEvent.keyboard("9");
      await expect(document.body).toHaveFocus();
      await expect(control).toHaveValue(value);
    }
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Después" })).toHaveFocus();
    // Se ve todo el texto, sin desplazarlo.
    const note = canvas.getByLabelText("Nota");
    await expect(note.scrollHeight).toBeLessThanOrEqual(note.clientHeight);
  },
});
