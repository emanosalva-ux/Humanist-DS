import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { InputOtp } from "./InputOtp";

const LAYOUTS = ["6", "3-3", "2-2-2"] as const;

const meta = preview.meta({
  title: "Components/Form fields/InputOtp",
  component: InputOtp,
  parameters: {
    docs: { description: { component: "Recoge un código de verificación de seis dígitos, como el que llega por mensaje para entrar." } },
  },
  args: { label: "Código de 6 dígitos", info: "Lo enviamos a tu correo. Vence en 10 minutos." },
  argTypes: {
    layout: { control: "select", options: LAYOUTS, description: "Cómo se agrupan los dígitos, igual que en el mensaje que recibe la persona.", table: { type: { summary: "6 | 3-3 | 2-2-2" }, defaultValue: { summary: "6" } } },
    label: { control: "text", description: "Qué es el campo. Siempre visible. Obligatoria.", table: { type: { summary: "string" } } },
    required: { control: "boolean", description: "Obligatorio: añade el asterisco y lo avisa a los lectores de pantalla. La app comprueba si está vacío.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    info: { control: "text", description: "Explica el campo en un tooltip, desde un icono junto a la etiqueta.", table: { type: { summary: "string" } } },
    showInfo: { control: "boolean", description: "Muestra el icono de información. Necesita `info`.", table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } } },
    helper: { control: "text", description: "El mensaje de error, bajo el campo: qué pasó y cómo corregirlo. Solo se ve con `validation=\"error\"`.", table: { type: { summary: "string" } } },
    validation: { control: "select", options: ["none", "error"], description: "Resultado de la validación.", table: { type: { summary: "none | error" }, defaultValue: { summary: "none" } } },
    disabled: { control: "boolean", description: "Deshabilitado: no se puede escribir ni enfocar.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    readOnly: { control: "boolean", description: "Solo lectura: se ve deshabilitado y no se puede enfocar, pero el dato se envía con el formulario.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    value: { control: false, description: "El código, solo con dígitos, si lo guarda la app.", table: { type: { summary: "string" } } },
    defaultValue: { control: false, description: "El código inicial, si la app no usa `value`.", table: { type: { summary: "string" } } },
    onChange: { control: false, description: "Se llama con cada cambio. `event.target.value` trae solo los dígitos.", table: { type: { summary: "(event: ChangeEvent) => void" } } },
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

/** Las tres formas de agrupar los dígitos. */
export const Layouts = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      {LAYOUTS.map((layout) => <InputOtp key={layout} layout={layout} label="Código de 6 dígitos" info="Lo enviamos a tu correo. Vence en 10 minutos." />)}
    </div>
  ),
});

/** Con un código que no es válido. */
export const Error = meta.story({ args: { layout: "3-3", defaultValue: "428615", validation: "error", helper: "Código inválido. Revisa el último mensaje que recibiste" } });

/** Deshabilitado, mientras se comprueba el código. */
export const Disabled = meta.story({ args: { layout: "3-3", defaultValue: "428615", disabled: true } });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({ args: { layout: "3-3", defaultValue: "428" } });

/** Escribir, corregir, pegar y foco. No sale en la barra lateral ni en la página. */
export const TestInputOtp = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { info: undefined, layout: "3-3", onChange: fn() },
  render: function Controlled(args) {
    const [value, setValue] = useState("");
    return <InputOtp {...args} value={value} onChange={(event) => { setValue(event.target.value); args.onChange?.(event); }} />;
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByLabelText<HTMLInputElement>("Código de 6 dígitos");
    const cells = [...canvasElement.querySelectorAll<HTMLElement>("[data-digit]")];
    const active = () => cells.flatMap((cell, i) => (getComputedStyle(cell).outlineStyle === "none" ? [] : [i]));
    await expect(cells.map((c) => [c.offsetWidth, c.offsetHeight])).toEqual(Array(6).fill([40, 40]));
    await expect(active()).toEqual([]);
    await userEvent.tab();
    await expect(active()).toEqual([0]);
    await userEvent.keyboard("4a2");
    await expect(input).toHaveValue("42");
    await expect(active()).toEqual([2]);
    await userEvent.keyboard("8615");
    await expect(input).toHaveValue("428615");
    // Con el código completo, vuelve atrás y corrige un dígito.
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect(active()).toEqual([3]);
    await userEvent.keyboard("9");
    await expect(input).toHaveValue("428915");
    await expect(active()).toEqual([4]);
    await userEvent.keyboard("{End}{Backspace}{Backspace}");
    await expect(input).toHaveValue("4289");
    await userEvent.paste("123-456");
    await expect(input).toHaveValue("123456");
    await expect(cells.map((c) => c.textContent).join("")).toBe("123456");
    await userEvent.tab();
    await expect(active()).toEqual([]);
  },
});
