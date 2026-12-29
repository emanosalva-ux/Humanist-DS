import { useRef, useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { copy } from "../../copy";
import { Checkbox } from "../Checkbox/Checkbox";
import { CheckboxGroup } from "./CheckboxGroup";

const meta = preview.meta({
  title: "Components/Form fields/CheckboxGroup",
  component: CheckboxGroup,
  parameters: {
    docs: { description: { component: "Reúne varias casillas en un campo con etiqueta y error: se marcan una, varias o ninguna." } },
  },
  args: {
    label: "Antecedentes",
    info: "Enfermedades diagnosticadas por un médico.",
    children: [
      <Checkbox key="1" label="Hipertensión arterial" value="hypertension" />,
      <Checkbox key="2" label="Diabetes" value="diabetes" />,
      <Checkbox key="3" label="Asma" value="asthma" />,
    ],
  },
  argTypes: {
    label: { control: "text", description: "Qué se elige. Siempre visible. Obligatoria.", table: { type: { summary: "string" } } },
    children: { control: false, description: "Las opciones: `Checkbox` con `label` y `value`. Obligatoria.", table: { type: { summary: "ReactNode" } } },
    value: { control: false, description: "Las opciones marcadas, cuando las controla la app con `onValueChange`.", table: { type: { summary: "string[]" } } },
    defaultValue: { control: false, description: "Las opciones marcadas al abrir, cuando no las controla la app.", table: { type: { summary: "string[]" }, defaultValue: { summary: "[]" } } },
    onValueChange: { control: false, description: "Recibe la lista nueva.", table: { type: { summary: "(value: string[]) => void" } } },
    required: { control: "boolean", description: "Obligatorio: añade el asterisco y lo avisa a los lectores de pantalla. La app comprueba si falta la respuesta.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    info: { control: "text", description: "Explica el grupo en un tooltip, desde un icono junto a la etiqueta.", table: { type: { summary: "string" } } },
    showInfo: { control: "boolean", description: "Muestra el icono de información. Necesita `info`.", table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } } },
    validation: { control: "select", options: ["none", "error"], description: "Resultado de la validación.", table: { type: { summary: "none | error" }, defaultValue: { summary: "none" } } },
    helper: { control: "text", description: "El mensaje de error, bajo las opciones. Solo se ve con `validation=\"error\"`.", table: { type: { summary: "string" } } },
    disabled: { control: "boolean", description: "Deshabilita todas las opciones. El icono de información sigue funcionando.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    name: { control: "text", description: "El nombre con el que se envía en un formulario.", table: { type: { summary: "string" }, defaultValue: { summary: "automático" } } },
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

/** «Ninguno» va al final: al marcarla se desmarcan las demás, y al revés. */
export const Exclusive = meta.story({
  args: {
    defaultValue: ["none"],
    children: [
      <Checkbox key="1" label="Hipertensión arterial" value="hypertension" />,
      <Checkbox key="2" label="Diabetes" value="diabetes" />,
      <Checkbox key="3" label="Asma" value="asthma" />,
      <Checkbox key="4" label="Ninguno" value="none" exclusive />,
    ],
  },
});

/** Falta la respuesta. Las casillas no cambian de color. */
export const Error = meta.story({ args: { required: true, validation: "error", helper: copy.error.required } });

/** Una sola casilla obligatoria, como un consentimiento. */
export const Consent = meta.story({
  args: {
    label: "Consentimiento informado",
    info: undefined,
    required: true,
    children: <Checkbox label="El paciente entendió el procedimiento y lo acepta" value="accepted" />,
  },
});

/** Todo el grupo deshabilitado. */
export const Disabled = meta.story({ args: { disabled: true, defaultValue: ["diabetes"] } });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({ args: { info: undefined, defaultValue: ["diabetes"] } });

const HISTORY = (
  <>
    <Checkbox label="Hipertensión arterial" value="hypertension" />
    <Checkbox label="Diabetes" value="diabetes" />
    <Checkbox label="Asma" value="asthma" />
    <Checkbox label="Ninguno" value="none" exclusive />
  </>
);

/** Medidas, nombre del grupo, error y grupo deshabilitado. No sale en la barra lateral ni en la página. */
export const TestGroup = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const [invalid, setInvalid] = useState(false);
    return (
      <>
        <CheckboxGroup label="Antecedentes" info="Diagnosticados por un médico." required validation={invalid ? "error" : "none"} helper="Elige una opción">
          {HISTORY}
        </CheckboxGroup>
        <button type="button" onClick={() => setInvalid(true)}>Validar</button>
        <CheckboxGroup label="Alergias" info="A medicamentos o alimentos." disabled defaultValue={["penicillin"]} aria-describedby="nota">
          <Checkbox label="Penicilina" value="penicillin" />
          <Checkbox label="Látex" value="latex" />
        </CheckboxGroup>
        <p id="nota">Según la última consulta</p>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    // El nombre lleva «obligatorio», sin el asterisco ni el botón de información.
    const group = canvas.getByRole("group", { name: "Antecedentes obligatorio" });
    await expect(group).not.toHaveAttribute("aria-required");
    const options = [...group.querySelectorAll("label")];
    const texts = options.map((option) => option.lastElementChild!.getBoundingClientRect());
    const label = canvas.getByText("Antecedentes").getBoundingClientRect();
    await expect(options.map((option) => option.offsetHeight)).toEqual([28, 28, 28, 28]);
    await expect(texts[0]!.top - label.bottom).toBe(8);
    await expect(texts[1]!.top - texts[0]!.bottom).toBe(8);
    await expect(group.offsetWidth).toBe(group.parentElement!.offsetWidth);

    await expect(canvas.queryByText("Elige una opción")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Validar" }));
    const message = canvas.getByText("Elige una opción");
    await expect(message.parentElement).toHaveAttribute("aria-live", "polite");
    await expect(message.getBoundingClientRect().top - texts[3]!.bottom).toBe(8);
    await expect(group).toHaveAccessibleDescription("Elige una opción");
    await expect(group).not.toHaveAttribute("aria-invalid");

    // Deshabilitado: las opciones no se pueden usar, pero la información sí. La etiqueta no cambia de color.
    const disabled = canvas.getByRole("group", { name: "Alergias" });
    await expect(disabled).toHaveAccessibleDescription("Según la última consulta");
    await expect(canvas.getByRole("checkbox", { name: "Penicilina" })).toBeDisabled();
    await expect(canvas.getByRole("checkbox", { name: "Penicilina" })).toBeChecked();
    await userEvent.click(canvas.getByText("Látex"));
    await expect(canvas.getByRole("checkbox", { name: "Látex" })).not.toBeChecked();
    await expect(getComputedStyle(canvas.getByText("Alergias")).color).toBe(getComputedStyle(canvas.getByText("Antecedentes")).color);
    await expect(getComputedStyle(canvas.getByText("Látex")).color).not.toBe(getComputedStyle(canvas.getByText("Asma")).color);
    const info = canvas.getByRole("button", { name: "Más información sobre Alergias" });
    info.focus();
    await expect(info).toHaveFocus();
  },
});

const changes = fn();

/** Una opción exclusiva, con valores deshabilitados o que ya no están en la lista. No sale en la barra lateral ni en la página. */
export const TestExclusive = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <>
      <CheckboxGroup label="Antecedentes" onValueChange={changes}>{HISTORY}</CheckboxGroup>
      <CheckboxGroup label="Alergias" defaultValue={["iodine", "penicillin", "latex"]} onValueChange={changes}>
        <Checkbox label="Penicilina" value="penicillin" disabled />
        <Checkbox label="Látex" value="latex" />
        <Checkbox label="Ninguna" value="none" exclusive />
      </CheckboxGroup>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    changes.mockClear();
    const option = (name: string) => canvas.getByRole("checkbox", { name });
    await userEvent.click(option("Diabetes"));
    await userEvent.click(option("Asma"));
    await expect(changes).toHaveBeenLastCalledWith(["diabetes", "asthma"]);
    await userEvent.click(option("Ninguno"));
    await expect(changes).toHaveBeenLastCalledWith(["none"]);
    await expect(option("Diabetes")).not.toBeChecked();
    await expect(option("Asma")).not.toBeChecked();
    await userEvent.click(option("Asma"));
    await expect(changes).toHaveBeenLastCalledWith(["asthma"]);
    await expect(option("Ninguno")).not.toBeChecked();
    await userEvent.click(option("Asma"));
    await expect(changes).toHaveBeenLastCalledWith([]);

    // Se conservan la deshabilitada y la que ya no está entre las opciones.
    await userEvent.click(option("Ninguna"));
    await expect(changes).toHaveBeenLastCalledWith(["iodine", "penicillin", "none"]);
    await expect(option("Penicilina")).toBeChecked();
    await expect(option("Látex")).not.toBeChecked();
  },
});

/** Controlado por la app, que puede no aceptar el cambio. No sale en la barra lateral ni en la página. */
export const TestControlled = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const [value, setValue] = useState<string[]>(["asthma"]);
    return (
      <form>
        {/* Máximo dos. */}
        <CheckboxGroup label="Antecedentes" value={value} onValueChange={(next) => next.length <= 2 && setValue(next)}>{HISTORY}</CheckboxGroup>
        <output>{value.join()}</output>
        <button type="reset">Limpiar</button>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const option = (name: string) => canvas.getByRole("checkbox", { name });
    await userEvent.click(option("Diabetes"));
    await expect(canvas.getByRole("status")).toHaveTextContent("asthma,diabetes");
    await userEvent.click(option("Hipertensión arterial"));
    await expect(option("Hipertensión arterial")).not.toBeChecked();
    await expect(canvas.getByRole("status")).toHaveTextContent("asthma,diabetes");
    // Si la app no cambia su valor con el reset, las casillas lo siguen mostrando.
    await userEvent.click(canvas.getByRole("button", { name: "Limpiar" }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(option("Diabetes")).toBeChecked();
    await expect(option("Asma")).toBeChecked();
  },
});

/** Dentro de un formulario: envío, Enter, reset y foco en el error. No sale en la barra lateral ni en la página. */
export const TestForm = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => {
    const first = useRef<HTMLInputElement>(null);
    const [sent, setSent] = useState<string>();
    const [late, setLate] = useState(false);
    const [locked, setLocked] = useState(false);
    return (
      <>
        <form
          id="ficha"
          onReset={(event) => locked && event.preventDefault()}
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget).getAll("history");
            setSent(values.join());
            if (!values.length) first.current!.focus();
          }}
        >
          <CheckboxGroup label="Antecedentes" name="history" defaultValue={["asthma"]}>
            <Checkbox ref={first} label="Hipertensión arterial" value="hypertension" />
            <Checkbox label="Asma" value="asthma" />
            {late && <Checkbox label="Epilepsia" value="epilepsy" />}
          </CheckboxGroup>
          <button type="submit">Guardar</button>
          <button type="reset">Limpiar</button>
        </form>
        <CheckboxGroup label="Alergias" name="history" form="ficha">
          <Checkbox label="Látex" value="latex" />
        </CheckboxGroup>
        <button type="button" onClick={() => setLate(true)}>Ver más</button>
        <button type="button" onClick={() => setLocked(true)}>Bloquear</button>
        <output>{sent}</output>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const option = (name: string) => canvas.getByRole("checkbox", { name });
    const press = (name: string) => userEvent.click(canvas.getByRole("button", { name }));
    const sent = canvas.getByRole("status");
    await userEvent.tab();
    await expect(option("Hipertensión arterial")).toHaveFocus();
    await userEvent.keyboard(" {Enter}");
    await expect(sent).toHaveTextContent("hypertension,asthma");
    // El grupo de fuera se envía con el formulario que dice `form`.
    await userEvent.click(option("Látex"));
    await press("Guardar");
    await expect(sent).toHaveTextContent("hypertension,asthma,latex");

    // El reset vuelve al valor inicial, también en una opción que apareció después.
    await press("Ver más");
    await userEvent.click(option("Epilepsia"));
    await userEvent.click(option("Asma"));
    await press("Limpiar");
    await waitFor(() => expect(option("Asma")).toBeChecked());
    await waitFor(() => expect(option("Hipertensión arterial")).not.toBeChecked());
    await expect(option("Epilepsia")).not.toBeChecked();
    await expect(option("Látex")).not.toBeChecked();
    // Y lo siguiente parte de ese valor.
    await userEvent.click(option("Hipertensión arterial"));
    await press("Guardar");
    await expect(sent).toHaveTextContent("hypertension,asthma");

    // Sin nada marcado, la app lleva el foco a la primera opción.
    await userEvent.click(option("Hipertensión arterial"));
    await userEvent.click(option("Asma"));
    await press("Guardar");
    await expect(option("Hipertensión arterial")).toHaveFocus();

    // Si la app cancela el reset, no cambia nada.
    await press("Bloquear");
    await press("Limpiar");
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(option("Asma")).not.toBeChecked();
  },
});
