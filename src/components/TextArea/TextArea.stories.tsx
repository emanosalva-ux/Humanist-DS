import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { TextArea } from "./TextArea";

const meta = preview.meta({
  title: "Components/Form fields/TextArea",
  component: TextArea,
  parameters: {
    docs: { description: { component: "Recoge un texto largo, de varias líneas: una nota, un motivo de consulta o una observación." } },
  },
  args: { label: "Motivo de consulta", info: "Lo que cuenta el paciente, con sus propias palabras.", placeholder: "Escribe aquí" },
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
    maxLength: { control: "number", description: "Máximo de caracteres. No corta el texto: al pasarse, el campo queda con error.", table: { type: { summary: "number" } } },
    showCounter: { control: "boolean", description: "Muestra cuántos caracteres van, si hay `maxLength`.", table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } } },
    maxLengthMessage: { control: "text", description: "El mensaje al pasarse de `maxLength`.", table: { type: { summary: "string" }, defaultValue: { summary: "Escribe máximo {maxLength} caracteres" } } },
    showMicrophone: { control: "boolean", description: "Muestra el botón de dictar. El dictado lo hace la app.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    dictating: { control: "boolean", description: "Si se está dictando.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    onDictatingChange: { control: false, description: "Recibe si se empieza o se deja de dictar.", table: { type: { summary: "(dictating: boolean) => void" } } },
    microphoneLabel: { control: "text", description: "Nombre del botón de dictar, para los lectores de pantalla.", table: { type: { summary: "string" }, defaultValue: { summary: "Dictar" } } },
    rows: { control: "number", description: "Líneas que se ven al principio.", table: { type: { summary: "number" }, defaultValue: { summary: "2" } } },
  },
  decorators: [
    // Guarda si se está dictando, como haría la app.
    (Story, { args }) => {
      const [dictating, setDictating] = useState(args.dictating);
      return <Story args={{ ...args, dictating, onDictatingChange: (next: boolean) => { setDictating(next); args.onDictatingChange?.(next); } }} />;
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

/** Con un máximo de caracteres y el contador. */
export const Counter = meta.story({ args: { maxLength: 500, defaultValue: "Dolor de cabeza desde hace tres días." } });

/** Con el botón de dictar. */
export const Microphone = meta.story({ args: { maxLength: 500, showMicrophone: true } });

/** Vacío y con más caracteres de los permitidos. */
export const Error = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      <TextArea label="Motivo de consulta" info="Lo que cuenta el paciente, con sus propias palabras." required validation="error" helper="Este campo es obligatorio" placeholder="Escribe aquí" />
      <TextArea label="Observación" info="Lo que deba saber quien atienda después." maxLength={20} defaultValue="Dolor de cabeza desde hace tres días." />
    </div>
  ),
});

/** Deshabilitado. */
export const Disabled = meta.story({ args: { disabled: true, maxLength: 500, showMicrophone: true, defaultValue: "Dolor de cabeza desde hace tres días." } });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({ args: { maxLength: 500 } });

/** Alto, límite, contador y botón de dictar. No sale en la barra lateral ni en la página. */
export const TestTextArea = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { label: "Nota", maxLength: 5, helper: "Breve", showMicrophone: true, onDictatingChange: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const area = canvas.getByLabelText("Nota");
    const box = area.parentElement!.parentElement!;
    await expect(box.offsetHeight).toBe(96);
    await expect(getComputedStyle(area.parentElement!).resize).toBe("vertical");
    await expect(area).toHaveAccessibleDescription("0/5 caracteres");
    await userEvent.type(area, "Dolor");
    await expect(area).not.toBeInvalid();
    await expect(getComputedStyle(box).outlineWidth).toBe("2px");
    await userEvent.type(area, "es");
    await expect(area).toHaveValue("Dolores");
    await expect(area).toBeInvalid();
    await expect(area).toHaveAccessibleDescription("Escribe máximo 5 caracteres 7/5 caracteres");
    const microphone = canvas.getByRole("button", { name: "Dictar" });
    await expect(microphone).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(microphone);
    await expect(args.onDictatingChange).toHaveBeenCalledWith(true);
    await expect(microphone).toHaveAttribute("aria-pressed", "true");
    // Pulsar la caja lleva el foco al texto.
    area.blur();
    await userEvent.pointer({ keys: "[MouseLeft]", target: box, coords: { clientX: box.getBoundingClientRect().left + 4, clientY: box.getBoundingClientRect().top + 4 } });
    await expect(area).toHaveFocus();
  },
});
