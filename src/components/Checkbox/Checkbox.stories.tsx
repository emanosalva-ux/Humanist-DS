import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Checkbox } from "./Checkbox";

const meta = preview.meta({
  title: "Components/Form fields/Checkbox",
  component: Checkbox,
  parameters: {
    docs: { description: { component: "Marca o desmarca una opción, sola o dentro de un grupo. Se aplica al guardar." } },
  },
  args: { label: "Recibir recordatorios" },
  argTypes: {
    label: { control: "text", description: "El texto de la opción. Sin él, `aria-label` o `aria-labelledby` es obligatorio.", table: { type: { summary: "string" } } },
    checked: { control: "boolean", description: "Si está marcada, cuando lo controla la app con `onChange`. Fuera de un grupo.", table: { type: { summary: "boolean" } } },
    defaultChecked: { control: "boolean", description: "Si está marcada al abrir, cuando no lo controla la app. Fuera de un grupo.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    indeterminate: { control: "boolean", description: "Selección parcial: algunas de las casillas que agrupa están marcadas. Va con `checked={false}`. Fuera de un grupo.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    value: { control: "text", description: "Lo que identifica la opción. Obligatorio dentro de un `CheckboxGroup`.", table: { type: { summary: "string" } } },
    exclusive: { control: "boolean", description: "Para «Ninguna»: al marcarla se desmarcan las demás, y al revés. Dentro de un grupo.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    disabled: { control: "boolean", description: "No se puede cambiar. Conserva su valor.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    onChange: { control: false, description: "El de HTML. El valor nuevo está en `event.target.checked`.", table: { type: { summary: "(event: ChangeEvent) => void" } } },
    "aria-label": { control: false, description: "El nombre de una casilla sin texto: «Seleccionar a Ana Ruiz».", table: { type: { summary: "string" } } },
    "aria-labelledby": { control: false, description: "El `id` del texto que da nombre a una casilla sin `label`.", table: { type: { summary: "string" } } },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story();

/** Marcada al abrir. */
export const Checked = meta.story({ args: { defaultChecked: true } });

/** Selección parcial: agrupa a otras casillas y solo hay algunas marcadas. */
export const Indeterminate = meta.story({ args: { label: "Todos los módulos", indeterminate: true, checked: false, onChange: () => {} } });

/** Deshabilitada, sin marcar y marcada. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex flex-col">
      <Checkbox label="Enviar por correo electrónico" disabled />
      <Checkbox label="Enviar por mensaje de texto" disabled defaultChecked />
    </div>
  ),
});

const PATIENTS = [
  { id: "ana", name: "Ana Ruiz", visit: "Control prenatal" },
  { id: "jorge", name: "Jorge Peña", visit: "Medicina general" },
  { id: "marta", name: "Marta Gil", visit: "Teleconsulta" },
];

function PatientTable() {
  const [selected, setSelected] = useState(["ana"]);
  const all = PATIENTS.length > 0 && selected.length === PATIENTS.length;
  return (
    <table className="text-sm text-default">
      <thead>
        <tr className="border-b border-default text-left">
          <th className="p-3">
            <Checkbox
              aria-label="Seleccionar todos los pacientes"
              checked={all}
              indeterminate={selected.length > 0 && !all}
              onChange={(event) => setSelected(event.target.checked ? PATIENTS.map(({ id }) => id) : [])}
            />
          </th>
          <th className="p-3">Paciente</th>
          <th className="p-3">Atención</th>
        </tr>
      </thead>
      <tbody>
        {PATIENTS.map(({ id, name, visit }) => (
          <tr key={id} className="border-b border-subtle">
            <td className="p-3">
              <Checkbox
                aria-label={`Seleccionar a ${name}`}
                checked={selected.includes(id)}
                onChange={(event) => setSelected(event.target.checked ? [...selected, id] : selected.filter((other) => other !== id))}
              />
            </td>
            <td className="p-3">{name}</td>
            <td className="p-3">{visit}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Sin texto, en una tabla. La casilla de la cabecera agrupa a las demás. */
export const InTable = meta.story({ render: () => <PatientTable /> });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <div className="flex flex-col">
      <Checkbox label="Recibir recordatorios" defaultChecked />
      <Checkbox label="Recibir resultados por correo" />
    </div>
  ),
});

/** Medidas, clic en el texto, teclado, foco y deshabilitada. No sale en la barra lateral ni en la página. */
export const TestCheckbox = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { onChange: fn() },
  render: ({ onChange }) => (
    <div className="max-w-80">
      <Checkbox label="Recibir recordatorios" onChange={onChange} />
      <Checkbox label="Autorizo que el equipo de salud consulte mi historia clínica cuando me atiendan en otra sede" />
      <Checkbox label="Deshabilitada" disabled defaultChecked onChange={onChange} />
      <Checkbox aria-label="Sin texto" />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>("checkbox", { name: "Recibir recordatorios" });
    const box = input.nextElementSibling as HTMLElement;
    const option = input.closest("label")!;
    await expect(option.offsetHeight).toBe(28);
    await expect([input.offsetWidth, input.offsetHeight]).toEqual([24, 24]);
    await expect([box.offsetWidth, box.offsetHeight]).toEqual([16, 16]);
    const text = canvas.getByText("Recibir recordatorios");
    await expect(text.getBoundingClientRect().left - box.getBoundingClientRect().right).toBe(8);
    // El área acaba con el texto, no con la fila.
    await expect(option.offsetWidth).toBeLessThan(option.parentElement!.offsetWidth);

    // Con varias líneas, la caja queda con la primera.
    const long = canvas.getByRole("checkbox", { name: /^Autorizo/ });
    const longText = canvas.getByText(/^Autorizo/).getBoundingClientRect();
    await expect(longText.height).toBeGreaterThan(20);
    await expect((long.nextElementSibling as HTMLElement).getBoundingClientRect().top - longText.top).toBe(2);

    // Sin texto, el área también es de 24 px.
    const bare = canvas.getByRole<HTMLInputElement>("checkbox", { name: "Sin texto" });
    await expect([bare.offsetWidth, bare.offsetHeight]).toEqual([24, 24]);
    await userEvent.click(bare);
    await expect(bare).toBeChecked();

    await userEvent.click(text);
    await expect(input).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);
    await userEvent.click(text);
    await expect(input).not.toBeChecked();

    // Sin marcar, el anillo ocupa el sitio del borde; marcada, va por fuera y el borde se queda.
    input.blur();
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(box).outlineWidth).toBe("2px");
    await expect(getComputedStyle(box).outlineOffset).toBe("-1px");
    await expect(getComputedStyle(box).borderTopColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.keyboard(" ");
    await expect(input).toBeChecked();
    await expect(getComputedStyle(box).outlineOffset).toBe("0px");
    await expect(getComputedStyle(box).borderTopColor).not.toBe("rgba(0, 0, 0, 0)");

    const disabled = canvas.getByRole("checkbox", { name: "Deshabilitada" });
    const calls = (args.onChange as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.click(canvas.getByText("Deshabilitada"));
    await expect(disabled).toBeChecked();
    await expect(disabled).toBeDisabled();
    await expect(args.onChange).toHaveBeenCalledTimes(calls);
    await expect(Number(getComputedStyle(disabled.parentElement!).opacity)).toBeLessThan(1);
    await expect(getComputedStyle(disabled.closest("label")!).cursor).toBe("not-allowed");
  },
});

/** Selección parcial: el clic avisa de `true` y manda la prop. No sale en la barra lateral ni en la página. */
export const TestIndeterminate = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { onChange: fn((event: { target: HTMLInputElement }) => event.target.checked) },
  render: ({ onChange }) => (
    <div>
      {/* La app no cambia nada: tiene que seguir parcial. */}
      <Checkbox label="Todos" indeterminate checked={false} onChange={onChange} />
      <PatientTable />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const fixed = canvas.getByRole<HTMLInputElement>("checkbox", { name: "Todos" });
    await expect(fixed).toBePartiallyChecked();
    const [, check, minus] = [...fixed.parentElement!.children].slice(1) as HTMLElement[];
    await expect(getComputedStyle(check!).display).toBe("none");
    await expect(getComputedStyle(minus!).display).toBe("flex");
    for (let click = 1; click <= 2; click++) {
      await userEvent.click(fixed);
      await expect(args.onChange).toHaveBeenCalledTimes(click);
      await expect(args.onChange).toHaveLastReturnedWith(true);
      await expect(fixed.indeterminate).toBe(true);
      await expect(fixed.checked).toBe(false);
    }

    const all = canvas.getByRole<HTMLInputElement>("checkbox", { name: "Seleccionar todos los pacientes" });
    const ana = canvas.getByRole("checkbox", { name: "Seleccionar a Ana Ruiz" });
    const jorge = canvas.getByRole("checkbox", { name: "Seleccionar a Jorge Peña" });
    await expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(all.indeterminate).toBe(false);
    await expect(jorge).toBeChecked();
    await userEvent.click(ana);
    await expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    await userEvent.click(all);
    await expect(all).not.toBeChecked();
    await expect(all.indeterminate).toBe(false);
    await expect(ana).not.toBeChecked();
  },
});

/** Suelta en un formulario: se envía, Enter envía y el reset la devuelve a su valor. No sale en la barra lateral ni en la página. */
export const TestForm = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <form onSubmit={(event) => { event.preventDefault(); event.currentTarget.dataset.sent = new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString(); }}>
      <Checkbox label="Recibir recordatorios" name="reminders" value="yes" defaultChecked />
      <Checkbox label="Recibir novedades" name="news" value="yes" />
      <button type="submit">Guardar</button>
      <button type="reset">Limpiar</button>
    </form>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const form = canvasElement.querySelector("form")!;
    const reminders = canvas.getByRole<HTMLInputElement>("checkbox", { name: "Recibir recordatorios" });
    const news = canvas.getByRole<HTMLInputElement>("checkbox", { name: "Recibir novedades" });
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    // Enter envía el formulario y no cambia la casilla.
    await expect(form.dataset.sent).toBe("reminders=yes");
    await expect(reminders).toBeChecked();
    await userEvent.click(reminders);
    await userEvent.click(news);
    await userEvent.click(canvas.getByRole("button", { name: "Guardar" }));
    await expect(form.dataset.sent).toBe("news=yes");
    await userEvent.click(canvas.getByRole("button", { name: "Limpiar" }));
    await expect(reminders).toBeChecked();
    await expect(news).not.toBeChecked();
  },
});
