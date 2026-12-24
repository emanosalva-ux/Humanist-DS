import type { Meta, StoryObj } from "@storybook/react-vite";
import { MONO_SIZES } from "../../tokens/type-variants";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { Text } from "../Text/Text";
import { TextMono } from "./TextMono";

const FOREGROUNDS = Object.keys(FOREGROUND_CLASSES) as Foreground[];

const meta = {
  title: "Components/Text/TextMono",
  component: TextMono,
  parameters: {
    docs: { description: { component: "Muestra identificadores y códigos en la fuente mono, para copiarlos, dictarlos o compararlos sin errores." } },
  },
  args: { children: "HC-004518" },
  argTypes: {
    children: { control: "text", description: "El identificador o código." },
    size: {
      control: "select",
      options: MONO_SIZES,
      description: "Tamaño del texto. El peso es siempre normal.",
      table: { type: { summary: MONO_SIZES.join(" | ") }, defaultValue: { summary: "base" } },
    },
    foreground: {
      control: "select",
      options: FOREGROUNDS,
      description: "Color del texto. `inherit` toma el del elemento que lo contiene.",
      table: { type: { summary: FOREGROUNDS.join(" | ") }, defaultValue: { summary: "default" } },
    },
    maxLines: {
      control: { type: "number", min: 1 },
      description: "Líneas visibles antes de cortar con «…». Sin valor, el texto no se corta.",
      table: { type: { summary: "number" } },
    },
    as: {
      control: "select",
      options: ["span", "p", "div", "label", "small", "strong", "em", "li", "dt", "dd"],
      description: "Etiqueta HTML. No cambia el tamaño, el peso ni el color.",
      table: { type: { summary: "span | p | div | label | small | strong | em | li | dt | dd" }, defaultValue: { summary: "span" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextMono>;

export default meta;
type Story = StoryObj;

export const Default: Story = {};

/** Los dos tamaños. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {MONO_SIZES.map((size) => (
        <TextMono key={size} as="p" size={size}>
          {size} · HC-004518
        </TextMono>
      ))}
    </div>
  ),
};

/** Dentro de una frase, con el mismo tamaño que el texto que lo rodea. */
export const InText: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Text as="p">
        Historia clínica <TextMono>HC-004518</TextMono>
      </Text>
      <Text as="p" size="sm" foreground="caption">
        Lote <TextMono size="sm" foreground="inherit">L1O0-8821</TextMono>
      </Text>
    </div>
  ),
};
