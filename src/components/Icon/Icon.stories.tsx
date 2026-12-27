import { expect } from "storybook/test";
import { CalendarClock, CircleAlert, CircleCheck, Info, Stethoscope } from "lucide-react";
import preview from "../../../.storybook/preview";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { Text } from "../Text/Text";
import { Icon } from "./Icon";

const SIZES = ["sm", "md", "lg"] as const;
const FOREGROUNDS = Object.keys(FOREGROUND_CLASSES) as Foreground[];
const ICONS = { info: <Info />, stethoscope: <Stethoscope />, "calendar-clock": <CalendarClock /> };

const meta = preview.meta({
  title: "Components/Text and icons/Icon",
  component: Icon,
  parameters: {
    docs: { description: { component: "Ayuda a reconocer un dato o un estado con un icono de Lucide, en los tamaños y colores del sistema." } },
  },
  args: { icon: <Info /> },
  argTypes: {
    icon: { control: "select", options: Object.keys(ICONS), mapping: ICONS, description: "El icono, de Lucide.", table: { type: { summary: "ReactNode" } } },
    size: {
      control: "select",
      options: SIZES,
      description: "Tamaño: 16, 20 o 24 px de lado.",
      table: { type: { summary: SIZES.join(" | ") }, defaultValue: { summary: "md" } },
    },
    foreground: {
      control: "select",
      options: FOREGROUNDS,
      description: "Color del icono. `inherit` toma el del texto que lo rodea.",
      table: { type: { summary: FOREGROUNDS.join(" | ") }, defaultValue: { summary: "inherit" } },
    },
    "aria-label": {
      control: "text",
      description: "Qué significa el icono, solo si informa sin un texto al lado. Sin él, los lectores de pantalla lo ignoran.",
      table: { type: { summary: "string" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6 text-default">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story();

/** Los tres tamaños. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-4">
      {SIZES.map((size) => (
        <Icon key={size} size={size} icon={<Stethoscope />} />
      ))}
    </div>
  ),
});

/** Los mismos colores que `Text`. */
export const Foregrounds = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-x-6 gap-y-3">
      {FOREGROUNDS.map((foreground) => (
        <Text key={foreground} as="div" size="sm" className="flex items-center gap-2">
          <Icon size="sm" foreground={foreground} icon={<Info />} />
          {foreground}
        </Text>
      ))}
    </div>
  ),
});

/** Junto a un texto: el icono toma su color y no se anuncia. */
export const WithText = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <Text as="div" className="flex items-center gap-2">
        <Icon icon={<CalendarClock />} />
        Próxima cita: 06/11/2026, 8:30
      </Text>
      <Text as="div" size="sm" foreground="error" className="flex items-center gap-2">
        <Icon size="sm" icon={<CircleAlert />} />
        Este campo es obligatorio
      </Text>
    </div>
  ),
});

/** Sin un texto al lado, `aria-label` dice lo que significa. */
export const Standalone = meta.story({
  render: () => <Icon icon={<CircleCheck />} foreground="success" aria-label="Vacuna aplicada" />,
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <div className="flex items-center gap-4">
      <Icon size="lg" icon={<Stethoscope />} />
      <Icon size="lg" icon={<CalendarClock />} />
      <Icon size="lg" icon={<Info />} />
    </div>
  ),
});

/** Medida, trazo, color y nombre accesible. No sale en la barra lateral ni en la página. */
export const TestIcon = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="text-error">
      {SIZES.map((size) => (
        <Icon key={size} size={size} icon={<Info />} data-testid={size} />
      ))}
      <Icon icon={<Info className="size-12" />} foreground="success" aria-label="Vacuna aplicada" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    for (const [size, px] of [["sm", 16], ["md", 20], ["lg", 24]] as const) {
      const box = canvas.getByTestId(size);
      await expect(box.getBoundingClientRect().width).toBe(px);
      await expect(box.querySelector("svg")!.getBoundingClientRect().width).toBe(px);
      await expect(box).toHaveAttribute("aria-hidden", "true");
      await expect(getComputedStyle(box).color).toBe(getComputedStyle(box.parentElement!).color);
    }
    const named = canvas.getByRole("img", { name: "Vacuna aplicada" });
    await expect(canvas.getAllByRole("img")).toHaveLength(1);
    await expect(named.querySelector("svg")!.getBoundingClientRect().width).toBe(20);
    await expect(getComputedStyle(named).color).not.toBe(getComputedStyle(named.parentElement!).color);
    for (const path of canvasElement.querySelectorAll("svg *")) await expect(getComputedStyle(path).strokeWidth).toBe("1.5px");
  },
});
