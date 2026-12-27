import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Text } from "../Text/Text";
import { Divider } from "./Divider";

const SIZES = ["sm", "md", "lg"] as const;

const meta = preview.meta({
  title: "Components/Layout and structure/Divider",
  component: Divider,
  parameters: {
    docs: { description: { component: "Separa con una línea grupos de contenido cuando el espacio no basta." } },
  },
  argTypes: {
    orientation: { control: "select", options: ["horizontal", "vertical"], description: "Hacia dónde va la línea. `vertical` toma el alto de la fila en la que está.", table: { type: { summary: "horizontal | vertical" }, defaultValue: { summary: "horizontal" } } },
    size: { control: "select", options: SIZES, description: "Grosor: 1, 2 o 4 px.", table: { type: { summary: SIZES.join(" | ") }, defaultValue: { summary: "sm" } } },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Text>Datos del paciente</Text>
      <Divider {...args} orientation="horizontal" />
      <Text>Datos del acompañante</Text>
    </div>
  ),
});

/** Entre elementos de una misma fila. */
export const Vertical = meta.story({
  render: () => (
    <div className="flex gap-4">
      <Text>Medicina general</Text>
      <Divider orientation="vertical" />
      <Text>Sede norte</Text>
    </div>
  ),
});

/** Los tres grosores: 1, 2 y 4 px. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      {SIZES.map((size) => <Divider key={size} size={size} />)}
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = Default.extend({});

/** Medidas en las dos orientaciones. No sale en la barra lateral ni en la página. */
export const TestDivider = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div>
      {SIZES.map((size) => <Divider key={size} size={size} data-testid={`horizontal-${size}`} />)}
      <div className="flex h-10 items-start">
        {SIZES.map((size) => <Divider key={size} size={size} orientation="vertical" data-testid={`vertical-${size}`} />)}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [size, px] of [["sm", 1], ["md", 2], ["lg", 4]] as const) {
      const horizontal = canvas.getByTestId(`horizontal-${size}`);
      await expect([horizontal.offsetHeight, horizontal.offsetWidth]).toEqual([px, horizontal.parentElement!.clientWidth]);
      const vertical = canvas.getByTestId(`vertical-${size}`);
      await expect([vertical.offsetWidth, vertical.offsetHeight]).toEqual([px, 40]);
      await expect(vertical).toHaveAttribute("aria-orientation", "vertical");
    }
    await expect(canvas.getAllByRole("separator")).toHaveLength(6);
  },
});
