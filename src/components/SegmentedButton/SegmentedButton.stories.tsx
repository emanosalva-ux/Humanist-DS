import { useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import { CalendarDays, List } from "lucide-react";
import preview from "../../../.storybook/preview";
import { Button } from "../Button/Button";
import { Heading } from "../Heading/Heading";
import { Text } from "../Text/Text";
import { SegmentedButton } from "./SegmentedButton";
import { SegmentedButtonItem } from "./SegmentedButtonItem";

const meta = preview.meta({
  title: "Components/Actions and navigation/SegmentedButton",
  component: SegmentedButton,
  parameters: {
    docs: { description: { component: "Cambia al instante entre dos o tres vistas del mismo contenido, o entre filtros que se excluyen." } },
  },
  args: {
    defaultValue: "week",
    "aria-label": "Vista de la agenda",
    children: [
      <SegmentedButtonItem key="1" value="day">Día</SegmentedButtonItem>,
      <SegmentedButtonItem key="2" value="week">Semana</SegmentedButtonItem>,
      <SegmentedButtonItem key="3" value="month">Mes</SegmentedButtonItem>,
    ],
  },
  argTypes: {
    value: { control: false, description: "El `value` de la opción elegida, si la controla la app. Hace falta esta o `defaultValue`.", table: { type: { summary: "string" } } },
    defaultValue: { control: false, description: "La opción inicial, si la app no la controla.", table: { type: { summary: "string" } } },
    onValueChange: { control: false, description: "Recibe el `value` de la opción que se elige.", table: { type: { summary: "(value: string) => void" } } },
    "aria-label": { control: "text", description: "Qué se elige: «Vista de la agenda». No se ve. Obligatoria, salvo con `aria-labelledby`.", table: { type: { summary: "string" } } },
    "aria-labelledby": { control: false, description: "El `id` de un título visible que ya dice qué se elige. Sustituye a `aria-label`.", table: { type: { summary: "string" } } },
    children: { control: false, description: "Dos o tres `SegmentedButtonItem`. Obligatoria.", table: { type: { summary: "ReactNode" } } },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
});

/** Tres vistas de la misma agenda. */
export const Default = meta.story();

/** Con icono: en todas las opciones o en ninguna. */
export const Icons = meta.story({
  args: {
    defaultValue: "list",
    "aria-label": "Vista de las citas",
    children: [
      <SegmentedButtonItem key="1" value="list" iconLeft={<List />}>Lista</SegmentedButtonItem>,
      <SegmentedButtonItem key="2" value="calendar" iconLeft={<CalendarDays />}>Calendario</SegmentedButtonItem>,
    ],
  },
});

/** Como filtro: una de las opciones muestra todo. */
export const Filter = meta.story({
  args: {
    defaultValue: "all",
    "aria-label": "Citas que se muestran",
    children: [
      <SegmentedButtonItem key="1" value="all">Todas</SegmentedButtonItem>,
      <SegmentedButtonItem key="2" value="confirmed">Confirmadas</SegmentedButtonItem>,
      <SegmentedButtonItem key="3" value="waiting">En espera</SegmentedButtonItem>,
    ],
  },
});

/** Ocupa todo el ancho: es lo recomendado en móvil. */
export const FullWidth = meta.story({ args: { className: "w-full" } });

/** La app controla la opción, y el título del contenido dice qué se ve. */
export const Controlled = meta.story({
  render: function ControlledStory() {
    const [view, setView] = useState("day");
    const titles: Record<string, string> = { day: "Lunes 06/07/2026", week: "Semana 06/07/2026–12/07/2026", month: "Julio 2026" };
    return (
      <div className="flex flex-col items-start gap-4">
        <SegmentedButton value={view} onValueChange={setView} aria-label="Vista de la agenda">
          <SegmentedButtonItem value="day">Día</SegmentedButtonItem>
          <SegmentedButtonItem value="week">Semana</SegmentedButtonItem>
          <SegmentedButtonItem value="month">Mes</SegmentedButtonItem>
        </SegmentedButton>
        <Heading type="h3">{titles[view]}</Heading>
        <Text>Agenda médica de Claudia Rodríguez</Text>
      </div>
    );
  },
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story();

const TEST_TAGS = ["!dev", "!autodocs"];
const optionOf = (radio: HTMLElement) => radio.closest("label")!;
const borderOf = (radio: HTMLElement) => getComputedStyle(optionOf(radio), "::after").borderTopColor;
const TRANSPARENT = "rgba(0, 0, 0, 0)";

/** Medidas, nombre, mouse y teclado, sin control de la app. No sale en la barra lateral ni en la página. */
export const TestKeyboard = meta.story({
  tags: TEST_TAGS,
  args: { onValueChange: fn() },
  render: (args) => (
    <div>
      <SegmentedButton {...args} />
      <div className="mt-4">
        <SegmentedButton defaultValue="list" aria-label="Vista de las citas">
          <SegmentedButtonItem value="list" iconLeft={<List />}>Lista</SegmentedButtonItem>
          <SegmentedButtonItem value="calendar" iconLeft={<CalendarDays />}>Calendario</SegmentedButtonItem>
        </SegmentedButton>
      </div>
      <button type="button">Después</button>
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole("radiogroup", { name: "Vista de la agenda" });
    const other = canvas.getByRole("radiogroup", { name: "Vista de las citas" });
    const [day, week, month] = within(group).getAllByRole<HTMLInputElement>("radio") as [HTMLInputElement, HTMLInputElement, HTMLInputElement];
    const list = within(other).getByRole<HTMLInputElement>("radio", { name: "Lista" });

    // Con icono mide lo mismo.
    for (const [box, radio] of [[group, week], [other, list]] as const) {
      await expect(box.offsetHeight).toBe(36);
      await expect(optionOf(radio).offsetHeight).toBe(28);
    }
    await expect(getComputedStyle(optionOf(week)).paddingLeft).toBe("16px");
    await expect(other.querySelector("svg")!.getBoundingClientRect().width).toBe(20);
    await expect(getComputedStyle(group).borderTopLeftRadius).toBe("12px");
    await expect(getComputedStyle(optionOf(week)).borderTopLeftRadius).toBe("8px");
    await expect(day.name).toBe(month.name);
    await expect(day.name).not.toBe(list.name);
    await expect(week).toBeChecked();

    // Entrar no elige. El anillo ocupa el sitio del borde.
    await expect(borderOf(week)).not.toBe(TRANSPARENT);
    await userEvent.tab();
    await expect(week).toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(getComputedStyle(optionOf(week)).outlineWidth).toBe("2px");
    await expect(getComputedStyle(optionOf(week)).outlineStyle).toBe("solid");
    await expect(borderOf(week)).toBe(TRANSPARENT);

    // Las flechas eligen y dan la vuelta, sin que nada cambie de tamaño.
    const { offsetWidth } = group;
    await userEvent.keyboard("{ArrowRight}");
    await expect(month).toHaveFocus();
    await expect(month).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("month");
    await userEvent.keyboard("{ArrowRight}");
    await expect(day).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(month).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledTimes(3);
    await expect(group.offsetWidth).toBe(offsetWidth);
    await expect(list).toBeChecked();

    // Una sola parada de Tab por grupo.
    await userEvent.tab();
    await expect(list).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Después" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await expect(month).toHaveFocus();

    // Se pulsa toda la opción, también su margen. Pulsar la elegida no hace nada.
    await userEvent.click(optionOf(day));
    await expect(day).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("day");
    await userEvent.click(optionOf(day));
    await expect(args.onValueChange).toHaveBeenCalledTimes(4);
  },
});

/** Con `value`, manda la app; un valor que no existe no elige ninguna. No sale en la barra lateral ni en la página. */
export const TestControlled = meta.story({
  tags: TEST_TAGS,
  args: { onValueChange: fn() },
  render: function TestControlledStory({ onValueChange }) {
    const [view, setView] = useState("day");
    return (
      <div className="flex flex-col items-start gap-4">
        <SegmentedButton value="day" onValueChange={onValueChange} aria-label="Fija">
          <SegmentedButtonItem value="day">Día</SegmentedButtonItem>
          <SegmentedButtonItem value="week">Semana</SegmentedButtonItem>
        </SegmentedButton>
        <h2 id="titulo">Vista del turno</h2>
        <SegmentedButton value={view} onValueChange={setView} aria-labelledby="titulo">
          <SegmentedButtonItem value="day">Día</SegmentedButtonItem>
          <SegmentedButtonItem value="week">Semana</SegmentedButtonItem>
        </SegmentedButton>
        <button type="button" onClick={() => setView("otra")}>Otra</button>
      </div>
    );
  },
  play: async ({ args, canvas, userEvent }) => {
    const radios = (name: string) => within(canvas.getByRole("radiogroup", { name })).getAllByRole("radio") as [HTMLElement, HTMLElement];
    // La app no acepta el cambio: sigue la de antes.
    const [fixedDay, fixedWeek] = radios("Fija");
    await userEvent.click(optionOf(fixedWeek));
    await expect(args.onValueChange).toHaveBeenCalledWith("week");
    await expect(fixedDay).toBeChecked();
    await expect(fixedWeek).not.toBeChecked();

    const [day, week] = radios("Vista del turno");
    await userEvent.click(optionOf(week));
    await expect(week).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Otra" }));
    await expect(day).not.toBeChecked();
    await expect(week).not.toBeChecked();
  },
});

/** Dentro de un formulario no se envía, `Enter` no lo manda y un reset no lo cambia. No sale en la barra lateral ni en la página. */
export const TestForm = meta.story({
  tags: TEST_TAGS,
  args: { onValueChange: fn(), onSubmit: fn() },
  render: ({ onSubmit, ...args }) => (
    <form
      aria-label="Notas"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(event as never);
      }}
    >
      <SegmentedButton {...args} />
      <SegmentedButton defaultValue="mine" aria-label="Notas que se muestran">
        <SegmentedButtonItem value="mine">Mías</SegmentedButtonItem>
        <SegmentedButtonItem value="all">Todas</SegmentedButtonItem>
      </SegmentedButton>
      <input aria-label="Nota" name="note" defaultValue="Control prenatal" />
      <Button htmlType="submit">Guardar</Button>
      <Button htmlType="reset" type="tertiary">Restablecer</Button>
    </form>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const form = canvas.getByRole<HTMLFormElement>("form");
    const week = canvas.getByRole("radio", { name: "Semana" });
    const month = canvas.getByRole("radio", { name: "Mes" });
    await userEvent.tab();
    await expect(week).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(month).toBeChecked();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await expect([...new FormData(form).keys()]).toEqual(["note"]);

    await userEvent.type(canvas.getByLabelText("Nota"), " al día");
    await userEvent.click(canvas.getByRole("button", { name: "Restablecer" }));
    await expect(canvas.getByLabelText("Nota")).toHaveValue("Control prenatal");
    await expect(month).toBeChecked();
    // El otro grupo sigue como estaba.
    await expect(canvas.getByRole("radio", { name: "Mías" })).toBeChecked();
    // La prueba de Enter vale porque el formulario sí se envía desde un campo.
    await userEvent.type(canvas.getByLabelText("Nota"), "{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
  },
});

/** A 320 px, con márgenes de 16. No sale en la barra lateral ni en la página. */
export const TestNarrow = meta.story({
  tags: TEST_TAGS,
  parameters: { viewport: { options: { narrow: { name: "320", styles: { width: "320px", height: "568px" } } } } },
  globals: { viewport: { value: "narrow" } },
  render: (args) => (
    <div className="-mx-2 flex flex-col items-start gap-4">
      <SegmentedButton {...args} />
      <SegmentedButton defaultValue="mine" aria-label="Citas que se muestran">
        <SegmentedButtonItem value="mine">Mis citas</SegmentedButtonItem>
        <SegmentedButtonItem value="team">Del equipo</SegmentedButtonItem>
        <SegmentedButtonItem value="waiting">Lista de espera</SegmentedButtonItem>
      </SegmentedButton>
      <SegmentedButton defaultValue="short" aria-label="Especialidad">
        <SegmentedButtonItem value="long" iconLeft={<List />}>Otorrinolaringología electroencefalográfica pediátrica</SegmentedButtonItem>
        <SegmentedButtonItem value="short">Electroencefalografistas</SegmentedButtonItem>
      </SegmentedButton>
      <SegmentedButton {...args} aria-label="Todo el ancho" className="w-full" />
      <SegmentedButton defaultValue="today" aria-label="Citas del día">
        <SegmentedButtonItem value="today">Hoy</SegmentedButtonItem>
        <SegmentedButtonItem value="team">Citas del equipo</SegmentedButtonItem>
        <SegmentedButtonItem value="waiting">Lista de espera</SegmentedButtonItem>
      </SegmentedButton>
    </div>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(document.documentElement.clientWidth).toBe(320));
    await document.fonts.ready;
    const [short, wrapped, long, full, uneven] = canvas.getAllByRole("radiogroup") as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    const options = (group: HTMLElement) => [...group.querySelectorAll("label")];

    await expect(getComputedStyle(options(short)[0]!).paddingLeft).toBe("8px");
    await expect(short.offsetHeight).toBe(36);
    await expect(short.offsetWidth).toBeLessThan(200);
    // Dos líneas de 20 px, y todas las opciones crecen a la vez.
    await expect(wrapped.offsetWidth).toBeLessThanOrEqual(288);
    await expect(options(wrapped).map((option) => option.offsetHeight)).toEqual([48, 48, 48]);
    await expect(full.offsetWidth).toBe(288);
    // Encogen las largas, que pueden saltar de línea: la corta no se parte.
    await expect(uneven.offsetWidth).toBeLessThanOrEqual(288);
    await expect(canvas.getByText("Hoy").offsetHeight).toBe(20);
    await expect(canvas.getByText("Citas del equipo").offsetHeight).toBe(40);

    // Ni con palabras muy largas se sale el texto ni aparece scroll horizontal.
    for (const option of [wrapped, long].flatMap(options)) {
      await expect(option.lastElementChild!.scrollWidth).toBeLessThanOrEqual(option.lastElementChild!.clientWidth || Infinity);
      await expect(option.lastElementChild!.getBoundingClientRect().right).toBeLessThanOrEqual(option.getBoundingClientRect().right);
    }
    await expect(long.offsetWidth).toBeLessThanOrEqual(288);
    await expect(document.documentElement.scrollWidth).toBe(320);
  },
});
