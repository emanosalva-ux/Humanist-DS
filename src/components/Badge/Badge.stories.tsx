import { expect, waitFor } from "storybook/test";
import { Calendar } from "lucide-react";
import preview from "../../../.storybook/preview";
import { Badge } from "./Badge";

const COLORS = ["gray", "blue", "purple", "green", "yellow", "orange", "red"] as const;
const SIZES = ["sm", "md"] as const;
const ICONS = { ninguno: undefined, calendar: <Calendar /> };
const icon = (description: string) =>
  ({ control: "select", options: Object.keys(ICONS), mapping: ICONS, description, table: { type: { summary: "ReactNode" } } }) as const;

const meta = preview.meta({
  title: "Components/Status and feedback/Badge",
  component: Badge,
  parameters: {
    docs: { description: { component: "Marca el estado, la categoría o un dato corto de un registro." } },
  },
  args: { children: "Confirmada" },
  argTypes: {
    children: { control: "text", description: "El texto: una o dos palabras.", table: { type: { summary: "ReactNode" } } },
    type: { control: "select", options: ["filled", "outline"], description: "`filled` para estados y categorías; `outline` para datos neutros, como una fecha.", table: { type: { summary: "filled | outline" }, defaultValue: { summary: "filled" } } },
    color: { control: "select", options: COLORS, if: { arg: "type", neq: "outline" }, description: "Color de acento, solo con `filled`. El mismo estado o categoría lleva siempre el mismo.", table: { type: { summary: COLORS.join(" | ") }, defaultValue: { summary: "gray" } } },
    size: { control: "select", options: SIZES, description: "Tamaño: 24 o 28 px de alto.", table: { type: { summary: SIZES.join(" | ") }, defaultValue: { summary: "sm" } } },
    iconLeft: icon("Icono antes del texto, de Lucide. Es decorativo."),
    iconRight: icon("Icono después del texto, de Lucide. Es decorativo."),
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({ args: { color: "green" } });

/** Los estados de un registro. */
export const StatusColors = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge color="green">Activo</Badge>
      <Badge color="gray">Inactivo</Badge>
    </div>
  ),
});

/** Los siete colores de `filled`. */
export const Colors = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge color="gray">Gris</Badge>
      <Badge color="blue">Azul</Badge>
      <Badge color="purple">Morado</Badge>
      <Badge color="green">Verde</Badge>
      <Badge color="yellow">Amarillo</Badge>
      <Badge color="orange">Naranja</Badge>
      <Badge color="red">Rojo</Badge>
    </div>
  ),
});

/** Para un dato neutro, como una fecha. */
export const Outline = meta.story({
  render: () => <Badge type="outline" iconLeft={<Calendar />}>06/11/2026</Badge>,
});

/** Los dos tamaños: 24 y 28 px de alto. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge color="blue" size="sm">En progreso</Badge>
      <Badge color="blue" size="md">En progreso</Badge>
    </div>
  ),
});

/** En un espacio estrecho, el texto se corta con «…». */
export const LongText = meta.story({
  render: () => (
    <div className="w-40">
      <Badge color="purple">Promoción y mantenimiento de la salud</Badge>
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <div className="flex gap-2">
      <Badge color="green">Al día</Badge>
      <Badge color="red">Vencida</Badge>
    </div>
  ),
});

/** Alto de cada tamaño y corte del texto. No sale en la barra lateral ni en la página. */
export const TestBadge = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div>
      {SIZES.map((size) => (
        <div key={size}>
          <Badge size={size} data-testid={`filled-${size}`}>Vigente</Badge>
          <Badge size={size} type="outline" iconLeft={<Calendar />} data-testid={`outline-${size}`}>Vigente</Badge>
        </div>
      ))}
      <div className="w-24"><Badge data-testid="long">Promoción y mantenimiento</Badge></div>
      <div className="flex w-24 gap-2"><Badge data-testid="row">Sobrecumplida</Badge><span className="w-full">Texto</span></div>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const [size, px] of [["sm", 24], ["md", 28]] as const) {
      await expect(canvas.getByTestId(`filled-${size}`).offsetHeight).toBe(px);
      await expect(canvas.getByTestId(`outline-${size}`).offsetHeight).toBe(px);
    }
    await expect(canvas.getByTestId("long").offsetWidth).toBe(96);
    // Solo el texto cortado recibe el foco, que lo muestra entero y se ve alrededor del badge.
    const long = canvas.getByTestId("long");
    await waitFor(() => expect(long.querySelector("[tabindex]")).not.toBeNull());
    await userEvent.tab();
    await expect(document.querySelector("[data-side]")).toHaveTextContent("Promoción y mantenimiento");
    await expect(getComputedStyle(long).outlineWidth).toBe("2px");
    await userEvent.tab();
    await expect(document.querySelector("[data-side]")).toHaveTextContent("Sobrecumplida");
    await userEvent.tab();
    await expect(document.querySelector("[data-side]")).toBeNull();
    // No se encoge por lo que tiene al lado.
    await expect(canvas.getByTestId("row").offsetHeight).toBe(24);
  },
});
