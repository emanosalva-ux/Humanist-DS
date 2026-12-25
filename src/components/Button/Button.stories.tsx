import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Plus } from "lucide-react";
import { Button } from "./Button";

const TYPES = ["primary", "secondary", "tertiary", "quaternary", "destructive"] as const;
const SIZES = ["sm", "md", "lg"] as const;
const ICONS = { ninguno: undefined, plus: <Plus /> };

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: { description: { component: "Ejecuta una acción: guardar, crear, cancelar o eliminar." } },
  },
  args: { children: "Guardar" },
  argTypes: {
    children: { control: "text", description: "El texto del botón.", table: { type: { summary: "ReactNode" } } },
    type: {
      control: "select",
      options: TYPES,
      description: "Jerarquía visual.",
      table: { type: { summary: TYPES.join(" | ") }, defaultValue: { summary: "primary" } },
    },
    size: {
      control: "select",
      options: SIZES,
      description: "Tamaño: 28, 36 o 44 px de alto.",
      table: { type: { summary: SIZES.join(" | ") }, defaultValue: { summary: "md" } },
    },
    iconLeft: { control: "select", options: Object.keys(ICONS), mapping: ICONS, description: "Icono antes del texto.", table: { type: { summary: "ReactNode" } } },
    iconRight: { control: "select", options: Object.keys(ICONS), mapping: ICONS, description: "Icono después del texto.", table: { type: { summary: "ReactNode" } } },
    disabled: { control: "boolean", description: "Deshabilitado: no se puede pulsar ni enfocar.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
    htmlType: {
      control: "select",
      options: ["button", "submit", "reset"],
      description: "El `type` de HTML. `submit` envía el formulario.",
      table: { type: { summary: "button | submit | reset" }, defaultValue: { summary: "button" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Los cinco tipos, de más a menos importancia, y el de borrar. */
export const Types: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="primary">Primary</Button>
      <Button type="secondary">Secondary</Button>
      <Button type="tertiary">Tertiary</Button>
      <Button type="quaternary">Quaternary</Button>
      <Button type="destructive">Destructive</Button>
    </div>
  ),
};

/** En una confirmación, con «Cancelar» al lado. */
export const Destructive: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="destructive">Eliminar agenda</Button>
      <Button type="tertiary">Cancelar</Button>
    </div>
  ),
};

/** Los tres tamaños. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {SIZES.map((size) => (
        <Button key={size} size={size}>Guardar</Button>
      ))}
    </div>
  ),
};

/** Con icono a la izquierda, a la derecha o a los dos lados. */
export const Icons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button iconLeft={<Plus />}>Nuevo</Button>
      <Button iconRight={<Plus />}>Nuevo</Button>
      <Button iconLeft={<Plus />} iconRight={<Plus />}>Nuevo</Button>
    </div>
  ),
};

/** Los cinco tipos, deshabilitados. */
export const Disabled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {TYPES.map((type) => (
        <Button key={type} type={type} disabled>Guardar</Button>
      ))}
    </div>
  ),
};

/** El trazo del icono mide 1,5 px con cualquier tamaño, dentro y fuera de un componente. */
export const TestIconStroke: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex items-center gap-4 text-default">
      <Button iconLeft={<Plus />}>Nuevo</Button>
      {["size-4", "size-5", "size-6", "size-12"].map((size) => <Plus key={size} className={size} />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const icons = [...canvasElement.querySelectorAll("svg")];
    await expect(icons.map((icon) => icon.getBoundingClientRect().width)).toEqual([20, 16, 20, 24, 48]);
    for (const path of canvasElement.querySelectorAll("svg path")) {
      await expect(getComputedStyle(path).strokeWidth).toBe("1.5px");
      await expect(getComputedStyle(path).vectorEffect).toBe("non-scaling-stroke");
    }
  },
};

/** Vista previa de la página Catalog. */
export const Catalog: Story = {
  render: () => (
    <div className="flex gap-3">
      <Button>Guardar</Button>
      <Button type="tertiary">Cancelar</Button>
    </div>
  ),
};

/** Alto de cada tamaño, foco con teclado y clic. No sale en la barra lateral ni en la página. */
export const TestButton: Story = {
  tags: ["!dev", "!autodocs"],
  args: { onClick: fn() },
  render: (args) => (
    <div className="flex items-center gap-4">
      <Button {...args} />
      <Button {...args} disabled data-testid="disabled" />
      {TYPES.flatMap((type) => SIZES.map((size) => <Button key={type + size} {...args} type={type} size={size} data-testid={`${type}-${size}`} />))}
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const [button] = canvas.getAllByRole("button");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button!).outlineWidth).toBe("2px");
    await userEvent.keyboard("{Enter}");
    await userEvent.click(button!);
    await expect(args.onClick).toHaveBeenCalledTimes(2);
    await expect(canvas.getByTestId("disabled")).toBeDisabled();
    for (const type of TYPES) {
      for (const [size, px] of [["sm", 28], ["md", 36], ["lg", 44]] as const) {
        const box = canvas.getByTestId(`${type}-${size}`);
        await expect(box.offsetHeight).toBe(px);
      }
    }
  },
};
