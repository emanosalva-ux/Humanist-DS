import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { Heading } from "./Heading";

const LONG = "Seguimiento de pacientes con riesgo cardiovascular en la sede El Rosario durante el primer semestre";
const FOREGROUNDS = Object.keys(FOREGROUND_CLASSES) as Foreground[];

const meta = {
  title: "Components/Heading",
  component: Heading,
  parameters: {
    docs: { description: { component: "Titula una pantalla, una sección o una subsección." } },
  },
  args: { children: "Historia clínica" },
  argTypes: {
    children: { control: "text", description: "El texto del título." },
    type: {
      control: "select",
      options: ["h1", "h2", "h3"],
      description: "Estilo del título: cómo se ve. Ya incluye el peso.",
      table: { type: { summary: "h1 | h2 | h3" }, defaultValue: { summary: "h2" } },
    },
    as: {
      control: "select",
      options: ["h1", "h2", "h3", "h4", "h5", "h6"],
      description: "Etiqueta HTML: el nivel del título en la página. No cambia el estilo.",
      table: { type: { summary: "h1 | h2 | h3 | h4 | h5 | h6" }, defaultValue: { summary: "la misma que type" } },
    },
    foreground: {
      control: "select",
      options: FOREGROUNDS,
      description: "Color del texto. `inherit` toma el del elemento que lo contiene.",
      table: { type: { summary: FOREGROUNDS.join(" | ") }, defaultValue: { summary: "default" } },
    },
    maxLines: {
      control: { type: "number", min: 1 },
      description: "Líneas visibles antes de cortar con «…». Sin valor, el título no se corta.",
      table: { type: { summary: "number" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Los tres estilos. */
export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Heading type="h1">Título de pantalla</Heading>
      <Heading type="h2">Título de sección</Heading>
      <Heading type="h3">Título de subsección</Heading>
    </div>
  ),
};

/** Vista previa de la página Catalog. */
export const Catalog: Story = { ...Types };

/** Se ve como un `h3`, pero en la página es un título de segundo nivel. */
export const As: Story = { args: { type: "h3", as: "h2", children: "Datos personales" } };

/** El mismo título, sin cortar y cortado en una línea. */
export const MaxLines: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <Heading>{LONG}</Heading>
      <Heading maxLines={1}>{LONG}</Heading>
    </div>
  ),
};

/** `title` solo cuando se corta, en los tres estilos. No sale en la barra lateral ni en la página. */
export const TestTitle: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="w-72">
      {(["h1", "h2", "h3"] as const).map((type) => (
        <div key={type}>
          <Heading type={type} maxLines={1} data-testid={`${type}-cortado`}>{LONG}</Heading>
          <Heading type={type} maxLines={1} data-testid={`${type}-cabe`}>Ágil y qué</Heading>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const type of ["h1", "h2", "h3"]) {
      const cut = canvas.getByTestId(`${type}-cortado`);
      await waitFor(() => expect(cut).toHaveAttribute("title", LONG));
      expect(cut.clientHeight).toBe(parseFloat(getComputedStyle(cut).lineHeight));
      expect(getComputedStyle(cut).fontWeight).toBe(type === "h1" ? "800" : "700");
      expect(canvas.getByTestId(`${type}-cabe`)).not.toHaveAttribute("title");
    }
  },
};
