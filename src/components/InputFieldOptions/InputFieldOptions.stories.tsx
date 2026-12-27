import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { InputFieldOptions } from "./InputFieldOptions";

const WEIGHT = [{ value: "kg", label: "kg" }, { value: "lb", label: "lb" }];
const DOCUMENT = [{ value: "CC", label: "CC" }, { value: "TI", label: "TI" }, { value: "CE", label: "CE" }];

const meta = preview.meta({
  title: "Components/Form fields/InputFieldOptions",
  component: InputFieldOptions,
  parameters: {
    docs: { description: { component: "Recoge un dato corto junto con una opción que lo completa, como su unidad o el tipo de documento." } },
  },
  args: { label: "Peso", info: "Se usa para calcular la dosis de los medicamentos.", placeholder: "70,5", inputMode: "decimal", options: WEIGHT, option: "kg", onOptionChange: fn(), optionsLabel: "Unidad" },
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
    options: { control: "object", description: "Las opciones: `value` es lo que recibe la app y `label`, lo que se ve. Obligatoria.", table: { type: { summary: "{ value: string; label: string }[]" } } },
    option: { control: "text", description: "El `value` de la opción elegida. Obligatoria.", table: { type: { summary: "string" } } },
    onOptionChange: { control: false, description: "Recibe el `value` de la opción que se elige. Obligatoria.", table: { type: { summary: "(option: string) => void" } } },
    optionsLabel: { control: "text", description: "Qué se elige en el desplegable, para los lectores de pantalla. Obligatoria.", table: { type: { summary: "string" } } },
  },
  decorators: [
    // Guarda la opción elegida, como haría la app.
    (Story, { args }) => {
      const [option, setOption] = useState(args.option);
      return <Story args={{ ...args, option, onOptionChange: (next: string) => { setOption(next); args.onOptionChange(next); } }} />;
    },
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

/** Con el tipo de documento. */
export const DocumentType = meta.story({
  args: { label: "Documento", info: "El que la persona usa hoy para identificarse.", placeholder: "1.032.568.998", inputMode: "numeric", options: DOCUMENT, option: "CC", optionsLabel: "Tipo de documento", required: true },
});

/** Con un dato que falta. */
export const Error = meta.story({
  args: { required: true, validation: "error", helper: "Este campo es obligatorio" },
});

/** Deshabilitado: tampoco se puede cambiar la opción. */
export const Disabled = meta.story({ args: { disabled: true } });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story();

/** Alto, nombres, foco de cada parte y cambio de opción. No sale en la barra lateral ni en la página. */
export const TestInputFieldOptions = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { info: undefined },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText("Peso");
    const select = canvas.getByRole("combobox", { name: "Unidad" });
    const box = input.parentElement!;
    await expect(box.offsetHeight).toBe(36);
    await expect(select.offsetHeight).toBe(28);
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(box).outlineWidth).toBe("2px");
    await userEvent.tab();
    await expect(select).toHaveFocus();
    await expect(getComputedStyle(select).outlineWidth).toBe("2px");
    await expect(getComputedStyle(box).outlineStyle).toBe("none");
    await userEvent.selectOptions(select, "lb");
    await expect(args.onOptionChange).toHaveBeenCalledWith("lb");
    await expect(select).toHaveValue("lb");
  },
});
