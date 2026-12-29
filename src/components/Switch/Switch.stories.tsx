import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { copy } from "../../copy";
import { Checkbox } from "../Checkbox/Checkbox";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import { Switch } from "./Switch";

const meta = preview.meta({
  title: "Components/Form fields/Switch",
  component: Switch,
  parameters: {
    docs: { description: { component: "Activa o desactiva una sola cosa, con efecto inmediato y sin pulsar «Guardar»." } },
  },
  args: { label: "Notificaciones por correo", caption: "Recibirás un correo por cada cita nueva", onChange: fn() },
  argTypes: {
    label: { control: "text", description: "Qué se activa. No cambia con el estado. Obligatoria, salvo que haya `aria-label` o `aria-labelledby`.", table: { type: { summary: "string" } } },
    caption: { control: "text", description: "Qué pasa al activarlo, debajo de la etiqueta. Necesita `label`.", table: { type: { summary: "string" } } },
    checked: { control: false, description: "Encendido o apagado, si lo controla la app. Va con `onChange`.", table: { type: { summary: "boolean" } } },
    defaultChecked: { control: false, description: "Valor inicial, si no lo controla la app. Solo para lo que no puede fallar al guardarse.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    onChange: { control: false, description: "Avisa del cambio. El valor nuevo es `event.target.checked`.", table: { type: { summary: "(event: ChangeEvent<HTMLInputElement>) => void" } } },
    disabled: { control: "boolean", description: "Deshabilitado: no se puede cambiar ni enfocar.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    validation: { control: false, description: "`error`, si el cambio no se guardó. Necesita `label` y `checked`.", table: { type: { summary: "none | error" }, defaultValue: { summary: "none" } } },
    helper: { control: false, description: "El mensaje de error, debajo. Solo se ve con `validation=\"error\"`. Necesita `label` y `checked`.", table: { type: { summary: "string" } } },
    "aria-label": { control: false, description: "El nombre, si no hay `label` ni un texto al lado que sirva.", table: { type: { summary: "string" } } },
    "aria-labelledby": { control: false, description: "El `id` del texto de al lado que le da nombre, si no hay `label`.", table: { type: { summary: "string" } } },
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

export const Default = meta.story({});

/** Sin texto propio: el de al lado ya dice qué activa. */
export const WithoutLabel = meta.story({
  render: () => (
    <div className="flex items-center justify-between gap-2">
      <Text id="saturday" size="sm">Atención los sábados</Text>
      <Switch aria-labelledby="saturday" defaultChecked />
    </div>
  ),
});

/** Varios seguidos, con un título que los agrupa. */
export const Several = meta.story({
  render: () => (
    <section className="flex flex-col gap-4">
      <Heading type="h3" as="h2">Avisos de la agenda</Heading>
      <Switch label="Cita nueva" defaultChecked />
      <Switch label="Cita cancelada" defaultChecked />
      <Switch label="Paciente en espera" caption="Suena cuando el paciente se registra en recepción" />
    </section>
  ),
});

/** El cambio no se guardó: vuelve a su valor anterior y dice qué pasó. */
export const Error = meta.story({
  render: () => (
    <Switch
      label="Recordatorios por mensaje de texto"
      caption="El paciente recibe un mensaje el día anterior a su cita"
      checked={false}
      onChange={() => {}}
      validation="error"
      helper={copy.error.saveFailed}
    />
  ),
});

/** Deshabilitado, apagado y encendido. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <Switch label="Teleconsulta" caption="Pide al administrador que la active en tu sede" disabled />
      <Switch label="Registro de seguridad" caption="Es obligatorio en todas las sedes" disabled defaultChecked />
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <Switch label="Cita nueva" defaultChecked />
      <Switch label="Cita cancelada" />
    </div>
  ),
});

const TEST = { tags: ["!dev", "!autodocs"] };
/** Lo que hay en el centro de un punto: así se comprueba el área pulsable de verdad. */
const at = (x: number, y: number) => document.elementFromPoint(x, y);
const thumbOf = (input: HTMLElement) => input.nextElementSibling!.firstElementChild!.getBoundingClientRect();

/** Medidas, nombre, teclado, área pulsable y foco. No sale en la barra lateral ni en la página. */
export const TestSwitch = meta.story({
  ...TEST,
  args: { "aria-describedby": "other" },
  render: (args) => (
    <div>
      <Switch {...args} />
      <p id="other">Se aplica a tu usuario</p>
      <Switch label="Teleconsulta" disabled />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>("switch", { name: "Notificaciones por correo" });
    const label = canvas.getByText("Notificaciones por correo");
    const caption = canvas.getByText("Recibirás un correo por cada cita nueva");
    const track = input.getBoundingClientRect();
    const text = label.getBoundingClientRect();
    await expect([track.width, track.height]).toEqual([44, 24]);
    // El círculo mide 20 px y deja 2 alrededor.
    await expect([thumbOf(input).width, thumbOf(input).left - track.left, thumbOf(input).top - track.top]).toEqual([20, 2, 2]);
    // La etiqueta y la pista empiezan a la misma altura; el caption va a 4 px.
    await expect(track.top).toBe(text.top);
    await expect(caption.getBoundingClientRect().top - text.bottom).toBe(4);
    await expect(input).toHaveAccessibleDescription("Recibirás un correo por cada cita nueva Se aplica a tu usuario");
    await expect(input).not.toHaveAttribute("aria-invalid");

    // Teclado. El anillo ocupa el sitio del borde si está apagado, y va por fuera si está encendido.
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).outlineWidth).toBe("2px");
    await expect(getComputedStyle(input).outlineOffset).toBe("-1px");
    await userEvent.keyboard(" ");
    await expect(input).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await expect(getComputedStyle(input).outlineOffset).toBe("0px");
    await waitFor(() => expect(track.right - thumbOf(input).right).toBe(2));
    await userEvent.keyboard("{Enter}");
    await expect(input).toBeChecked();

    // Área pulsable: el control y la etiqueta, no el hueco entre los dos ni el caption.
    const middle = track.top + track.height / 2;
    await expect(at(track.left + 22, middle)).toBe(input);
    await expect(at(track.right - 12, middle)).toBe(input);
    await expect(at(text.left + 4, text.top + 10)).toBe(label);
    await expect(at(text.right + 8, text.top + 10)?.closest("label, input")).toBeNull();
    await userEvent.click(caption);
    await expect(input).toBeChecked();
    await userEvent.click(label);
    await expect(input).not.toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(2);

    // Deshabilitado: ni el mouse ni el teclado llegan.
    const disabled = canvas.getByRole("switch", { name: "Teleconsulta" });
    await userEvent.click(canvas.getByText("Teleconsulta"));
    await expect(disabled).not.toBeChecked();
    await expect(disabled.parentElement!).not.toHaveStyle({ opacity: "1" });
    await expect(getComputedStyle(canvas.getByText("Teleconsulta")).color).not.toBe(getComputedStyle(label).color);
    await expect(getComputedStyle(canvas.getByText("Teleconsulta")).cursor).toBe("not-allowed");
    input.focus();
    await userEvent.tab();
    await expect(disabled).not.toHaveFocus();
  },
});

function SaveFails() {
  const [checked, setChecked] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Switch
        label="Recordatorios"
        caption="El día anterior a la cita"
        checked={checked}
        onChange={(event) => {
          setChecked(event.target.checked);
          setFailed(false);
        }}
        validation={failed ? "error" : "none"}
        helper={copy.error.saveFailed}
      />
      <button type="button" onClick={() => { setChecked(false); setFailed(true); }}>Falla</button>
      <Switch label="Fijo" checked onChange={() => {}} />
    </>
  );
}

/** Controlado: cambia al momento y, si falla el guardado, vuelve atrás y lo anuncia. No sale en la barra lateral ni en la página. */
export const TestControlled = meta.story({
  ...TEST,
  render: () => <SaveFails />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("switch", { name: "Recordatorios" });
    const live = canvasElement.querySelector('[aria-live="polite"]')!;
    await expect(live).toBeEmptyDOMElement();
    await userEvent.click(input);
    await expect(input).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Falla" }));
    await expect(input).not.toBeChecked();
    const message = canvas.getByText(copy.error.saveFailed);
    await expect(live).toContainElement(message);
    await expect(input).toHaveAccessibleDescription(`El día anterior a la cita ${copy.error.saveFailed}`);
    // Falló el guardado, no el valor.
    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(message.getBoundingClientRect().top - canvas.getByText("El día anterior a la cita").getBoundingClientRect().bottom).toBe(8);
    // El error se quita en el siguiente intento.
    await userEvent.click(input);
    await expect(live).toBeEmptyDOMElement();
    await expect(input).toHaveAccessibleDescription("El día anterior a la cita");
    // Si la app no acepta el cambio, no se mueve.
    await userEvent.click(canvas.getByRole("switch", { name: "Fijo" }));
    await expect(canvas.getByRole("switch", { name: "Fijo" })).toBeChecked();
  },
});

const submit = fn();
const keyDown = fn();

/** En un formulario: se envía, se restablece y Enter no lo envía. No sale en la barra lateral ni en la página. */
export const TestForm = meta.story({
  ...TEST,
  beforeEach: () => {
    submit.mockClear();
    keyDown.mockClear();
  },
  render: () => (
    <form onSubmit={(event) => { event.preventDefault(); submit([...new FormData(event.currentTarget)]); }}>
      <Switch label="Correo" name="email" defaultChecked onKeyDown={keyDown} />
      <Switch label="Mensaje" name="channel" value="sms" />
      <fieldset disabled>
        <Switch label="Llamada" name="call" defaultChecked />
      </fieldset>
      <button type="submit">Enviar</button>
      <button type="reset">Restablecer</button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole("switch", { name: "Correo" });
    const sms = canvas.getByRole("switch", { name: "Mensaje" });
    email.focus();
    await userEvent.keyboard("{Enter}");
    await expect(keyDown).toHaveBeenCalledTimes(1);
    await expect(submit).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }));
    await expect(submit).toHaveBeenLastCalledWith([["email", "on"]]);
    await userEvent.click(email);
    await userEvent.click(sms);
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }));
    await expect(submit).toHaveBeenLastCalledWith([["channel", "sms"]]);
    await userEvent.click(canvas.getByRole("button", { name: "Restablecer" }));
    await expect(email).toBeChecked();
    await expect(sms).not.toBeChecked();
    await waitFor(() => expect(sms.getBoundingClientRect().left - thumbOf(sms).left).toBe(-2));
    // Dentro de un `fieldset` deshabilitado también se ve deshabilitado.
    await expect(getComputedStyle(canvas.getByText("Llamada")).color).not.toBe(getComputedStyle(canvas.getByText("Correo")).color);
  },
});

const LONG = "Avisar al médico tratante cuando un resultado de laboratorio quede fuera del rango de referencia";

/** Texto largo en poco ancho, y sin texto. No sale en la barra lateral ni en la página. */
export const TestEdgeCases = meta.story({
  ...TEST,
  render: () => (
    <div className="flex w-40 flex-col gap-4">
      <Switch label={LONG} caption={LONG} />
      <Switch label="Electroencefalografistas" />
      <Switch aria-label="Atención los sábados" className="mt-2" />
    </div>
  ),
  play: async ({ canvas }) => {
    const [long, word, bare] = canvas.getAllByRole("switch") as [HTMLElement, HTMLElement, HTMLElement];
    for (const input of [long, word, bare]) await expect([input.offsetWidth, input.offsetHeight]).toEqual([44, 24]);
    const label = canvas.getAllByText(LONG)[0]!;
    await expect(label.offsetHeight).toBeGreaterThan(40);
    await expect(long.getBoundingClientRect().top).toBe(label.getBoundingClientRect().top);
    // Nada se sale de los 160 px: ni el texto ni el control.
    for (const row of [long, word].map((input) => input.closest<HTMLElement>(".group\\/switch")!)) {
      await expect(row.scrollWidth).toBeLessThanOrEqual(160);
    }
    await expect(bare).toHaveAccessibleName("Atención los sábados");
    const box = bare.parentElement!.parentElement!;
    await expect([bare.parentElement!.offsetWidth, box.offsetHeight]).toEqual([44, 24]);
    await expect(box).toHaveClass("mt-2");
  },
});

/** Controlado por la app, dentro de un formulario que se restablece: a mano o al terminar una `action` de React. No sale en la barra lateral ni en la página. */
export const TestControlledReset = meta.story({
  ...TEST,
  render: () => {
    const [on, setOn] = useState(false);
    const [checked, setChecked] = useState(false);
    const [sent, setSent] = useState(0);
    return (
      <form action={async () => setSent((n) => n + 1)}>
        <Switch label="Correo" checked={on} onChange={(event) => setOn(event.target.checked)} />
        <Checkbox label="Incluye festivos" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        <button type="submit">Enviar</button>
        <button type="reset">Restablecer</button>
        <output>{`${on} ${checked} ${sent}`}</output>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const controls = [canvas.getByRole("switch"), canvas.getByRole("checkbox")];
    const state = canvas.getByRole("status");
    for (const control of controls) await userEvent.click(control);
    for (const [name, text] of [["Restablecer", "true true 0"], ["Enviar", "true true 1"]] as const) {
      await userEvent.click(canvas.getByRole("button", { name }));
      await waitFor(() => expect(state).toHaveTextContent(text));
      await new Promise((resolve) => setTimeout(resolve, 50));
      for (const control of controls) await expect(control).toBeChecked();
    }
    // Y el primer clic lo apaga.
    for (const control of controls) await userEvent.click(control);
    await expect(state).toHaveTextContent("false false 1");
  },
});
