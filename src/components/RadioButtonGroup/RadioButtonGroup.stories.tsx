import { useActionState, useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { copy } from "../../copy";
import { Checkbox } from "../Checkbox/Checkbox";
import { CheckboxGroup } from "../CheckboxGroup/CheckboxGroup";
import { RadioButtonGroup } from "./RadioButtonGroup";
import { RadioButtonItem } from "./RadioButtonItem";

const meta = preview.meta({
  title: "Components/Form fields/RadioButtonGroup",
  component: RadioButtonGroup,
  parameters: {
    docs: { description: { component: "Elige una sola opción entre pocas, de 2 a 6, todas a la vista." } },
  },
  args: {
    label: "Modalidad de la cita",
    info: "Define si el paciente recibe una dirección o un enlace.",
    children: [
      <RadioButtonItem key="1" label="Presencial" value="in-person" />,
      <RadioButtonItem key="2" label="Teleconsulta" value="remote" />,
      <RadioButtonItem key="3" label="Domiciliaria" value="home" />,
    ],
  },
  argTypes: {
    label: { control: "text", description: "Qué se elige. Siempre visible. Obligatoria.", table: { type: { summary: "string" } } },
    children: { control: false, description: "Las opciones: `RadioButtonItem`. Obligatoria.", table: { type: { summary: "ReactNode" } } },
    value: { control: false, description: "La opción elegida, cuando la controla la app con `onValueChange`. `null` es ninguna.", table: { type: { summary: "string | null" } } },
    defaultValue: { control: false, description: "La opción elegida al abrir, cuando no la controla la app.", table: { type: { summary: "string" } } },
    onValueChange: { control: false, description: "Recibe el `value` de la opción elegida.", table: { type: { summary: "(value: string) => void" } } },
    required: { control: "boolean", description: "Obligatorio: añade el asterisco y lo avisa a los lectores de pantalla. La app comprueba si falta la respuesta.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    info: { control: "text", description: "Explica el grupo en un tooltip, desde un icono junto a la etiqueta.", table: { type: { summary: "string" } } },
    showInfo: { control: "boolean", description: "Muestra el icono de información. Necesita `info`.", table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } } },
    validation: { control: "select", options: ["none", "error"], description: "Resultado de la validación.", table: { type: { summary: "none | error" }, defaultValue: { summary: "none" } } },
    helper: { control: "text", description: "El mensaje de error, bajo las opciones. Solo se ve con `validation=\"error\"`.", table: { type: { summary: "string" } } },
    disabled: { control: "boolean", description: "Deshabilita todas las opciones. El icono de información sigue funcionando.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    name: { control: "text", description: "El nombre con el que se envía en un formulario. Distinto en cada grupo.", table: { type: { summary: "string" }, defaultValue: { summary: "automático" } } },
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

/** Con una opción ya elegida, como al editar un registro. */
export const Selected = meta.story({ args: { defaultValue: "remote" } });

/** Falta la respuesta. Los círculos no cambian de color. */
export const Error = meta.story({ args: { required: true, validation: "error", helper: copy.error.required } });

/** Todo el grupo deshabilitado. */
export const Disabled = meta.story({ args: { disabled: true, defaultValue: "remote" } });

/** Una opción que no se puede elegir. */
export const DisabledItem = meta.story({
  args: {
    defaultValue: "in-person",
    children: [
      <RadioButtonItem key="1" label="Presencial" value="in-person" />,
      <RadioButtonItem key="2" label="Teleconsulta" value="remote" />,
      <RadioButtonItem key="3" label="Domiciliaria" value="home" disabled />,
    ],
  },
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({ args: { info: undefined, defaultValue: "in-person" } });

const changes = fn();

/** Medidas, nombre, teclado y error. Dos grupos sin `name` no se mezclan. No sale en la barra lateral ni en la página. */
export const TestRadioButtonGroup = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const [invalid, setInvalid] = useState(false);
    return (
      <>
        <RadioButtonGroup label="Modalidad" info="Dónde se atiende." required validation={invalid ? "error" : "none"} helper="Elige una opción" onValueChange={changes}>
          <RadioButtonItem label="Presencial" value="in-person" />
          <RadioButtonItem label="Teleconsulta" value="remote" disabled />
          <RadioButtonItem label="Domiciliaria, si el paciente no puede salir de su casa o vive lejos de la sede" value="home" />
        </RadioButtonGroup>
        <button type="button" onClick={() => setInvalid(true)}>Validar</button>
        <RadioButtonGroup label="Prioridad" defaultValue="low" disabled info="La asigna el triage.">
          <RadioButtonItem label="Baja" value="low" />
          <RadioButtonItem label="Alta" value="high" />
        </RadioButtonGroup>
        <RadioButtonGroup label="Dato antiguo" defaultValue="phone">
          <RadioButtonItem label="Sí" value="yes" />
          <RadioButtonItem label="No" value="no" />
        </RadioButtonGroup>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    changes.mockClear();
    const group = canvas.getByRole("radiogroup", { name: "Modalidad" });
    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(group).not.toHaveAttribute("aria-invalid");
    const [first, , last] = within(group).getAllByRole<HTMLInputElement>("radio");
    const [circle, dot] = [...first!.parentElement!.children].slice(1) as HTMLElement[];
    await expect([first!.offsetWidth, first!.offsetHeight]).toEqual([24, 24]);
    await expect([circle!.offsetWidth, circle!.offsetHeight]).toEqual([16, 16]);
    await expect(first!.closest("label")!.offsetHeight).toBe(28);
    await expect(getComputedStyle(dot!).display).toBe("none");
    // Nada elegido: se entra por la primera, después del icono de información.
    await userEvent.tab();
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await expect(first).not.toBeChecked();
    await expect(getComputedStyle(circle!).outlineWidth).toBe("2px");
    await expect(getComputedStyle(circle!).borderTopColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.keyboard(" ");
    await expect(first).toBeChecked();
    await expect([dot!.offsetWidth, dot!.offsetHeight]).toEqual([8, 8]);
    const [outer, inner] = [circle!, dot!].map((element) => element.getBoundingClientRect());
    await expect([inner!.top - outer!.top, inner!.left - outer!.left]).toEqual([4, 4]);
    // Las flechas eligen y saltan la deshabilitada.
    await userEvent.keyboard("{ArrowDown}");
    await expect(last).toHaveFocus();
    await expect(last).toBeChecked();
    await expect(first).not.toBeChecked();
    await expect(changes.mock.calls).toEqual([["in-person"], ["home"]]);

    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAccessibleDescription("Elige una opción");
    await expect(canvas.getByText("Elige una opción").parentElement).toHaveAttribute("aria-live", "polite");

    // Los otros grupos no cambian: cada uno tiene su nombre.
    await expect(canvas.getByRole("radio", { name: "Baja" })).toBeChecked();
    await userEvent.click(canvas.getByText("Alta"));
    await expect(canvas.getByRole("radio", { name: "Alta" })).not.toBeChecked();
    await expect(canvas.getByRole("button", { name: "Más información sobre Prioridad" })).toBeEnabled();
    // Un valor que no está entre las opciones deja el grupo sin elegir.
    await expect(canvas.getByRole("radio", { name: "Sí" })).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "No" })).not.toBeChecked();
  },
});

/** Controlado: `null` es ninguna, y la app puede no aceptar el cambio. No sale en la barra lateral ni en la página. */
export const TestControlled = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const [value, setValue] = useState<string | null>(null);
    return (
      <form>
        <RadioButtonGroup label="Modalidad" value={value} onValueChange={(next) => next !== "home" && setValue(next)}>
          <RadioButtonItem label="Presencial" value="in-person" />
          <RadioButtonItem label="Teleconsulta" value="remote" />
          <RadioButtonItem label="Domiciliaria" value="home" />
        </RadioButtonGroup>
        <button type="button" onClick={() => setValue(null)}>Quitar</button>
        <button type="reset">Limpiar</button>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const option = (name: string) => canvas.getByRole("radio", { name });
    await expect(canvas.queryByRole("radio", { checked: true })).toBeNull();
    await userEvent.click(option("Teleconsulta"));
    await expect(option("Teleconsulta")).toBeChecked();
    await userEvent.click(option("Domiciliaria"));
    await expect(option("Domiciliaria")).not.toBeChecked();
    await expect(option("Teleconsulta")).toBeChecked();
    // Si la app no cambia su valor con el reset, el grupo lo sigue mostrando.
    await userEvent.click(canvas.getByRole("button", { name: "Limpiar" }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(option("Teleconsulta")).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Quitar" }));
    await expect(canvas.queryByRole("radio", { checked: true })).toBeNull();
    await userEvent.click(option("Presencial"));
    await expect(option("Presencial")).toBeChecked();
  },
});

/** Dentro de un formulario: envío, Enter y reset. No sale en la barra lateral ni en la página. */
export const TestForm = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const [sent, setSent] = useState<string>();
    return (
      <form onSubmit={(event) => { event.preventDefault(); setSent(String(new FormData(event.currentTarget).get("mode"))); }}>
        <RadioButtonGroup label="Modalidad" name="mode" defaultValue="remote">
          <RadioButtonItem label="Presencial" value="in-person" />
          <RadioButtonItem label="Teleconsulta" value="remote" />
        </RadioButtonGroup>
        <button type="submit">Guardar</button>
        <button type="reset">Limpiar</button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const [first, second] = canvas.getAllByRole("radio");
    // Se entra por la elegida.
    await userEvent.tab();
    await expect(second).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("status")).toHaveTextContent("remote");
    await userEvent.click(first!);
    await userEvent.click(canvas.getByRole("button", { name: "Guardar" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("in-person");
    await userEvent.click(canvas.getByRole("button", { name: "Limpiar" }));
    await waitFor(() => expect(second).toBeChecked());
    await expect(first).not.toBeChecked();
    // Tras el reset, volver a elegir la misma opción avisa y se envía.
    await userEvent.click(first!);
    await userEvent.click(canvas.getByRole("button", { name: "Guardar" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("in-person");
  },
});

/** Una `action` de React que devuelve lo enviado como `defaultValue`: no se pierde la respuesta. No sale en la barra lateral ni en la página. */
export const TestFormAction = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const [sent, send] = useActionState(
      async (_: unknown, data: FormData) => ({ mode: String(data.get("mode")), history: data.getAll("history").map(String), done: true }),
      { mode: "in-person", history: ["asthma"], done: false },
    );
    return (
      <form action={send}>
        <RadioButtonGroup label="Modalidad" name="mode" defaultValue={sent.mode}>
          <RadioButtonItem label="Presencial" value="in-person" />
          <RadioButtonItem label="Teleconsulta" value="remote" />
        </RadioButtonGroup>
        <CheckboxGroup label="Antecedentes" name="history" defaultValue={sent.history}>
          <Checkbox label="Asma" value="asthma" />
          <Checkbox label="Diabetes" value="diabetes" />
        </CheckboxGroup>
        <button type="submit">Guardar</button>
        <output>{sent.done && `${sent.mode} ${sent.history.join()}`}</output>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Teleconsulta" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Diabetes" }));
    await userEvent.click(canvas.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("remote asthma,diabetes"));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(canvas.getByRole("radio", { name: "Teleconsulta" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Asma" })).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Diabetes" })).toBeChecked();
  },
});
