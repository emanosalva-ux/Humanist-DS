import { expect, fn, waitFor } from "storybook/test";
import { Plus } from "lucide-react";
import preview from "../../../.storybook/preview";
import { IconButton } from "./IconButton";

const TYPES = ["primary", "secondary", "tertiary", "quaternary", "destructive"] as const;
const SIZES = ["sm", "md", "lg"] as const;
const ICONS = { ninguno: undefined, plus: <Plus /> };

const meta = preview.meta({
  title: "Components/Actions and navigation/IconButton",
  component: IconButton,
  parameters: {
    docs: { description: { component: "Ejecuta una acción con solo un icono, cuando no cabe un texto." } },
  },
  args: { icon: <Plus />, "aria-label": "Nuevo paciente" },
  argTypes: {
    icon: { options: ["plus"], mapping: ICONS, control: false, description: "El icono, de Lucide.", table: { type: { summary: "ReactNode" } } },
    "aria-label": { control: "text", description: "Qué hace el botón. Obligatorio: lo dice el lector de pantalla y se ve en un tooltip.", table: { type: { summary: "string" } } },
    type: {
      control: "select",
      options: TYPES,
      description: "Jerarquía visual.",
      table: { type: { summary: TYPES.join(" | ") }, defaultValue: { summary: "primary" } },
    },
    size: {
      control: "select",
      options: SIZES,
      description: "Tamaño: 28, 36 o 44 px de lado.",
      table: { type: { summary: SIZES.join(" | ") }, defaultValue: { summary: "md" } },
    },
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
});

export const Default = meta.story();

/** Los cinco tipos, de más a menos importancia, y el de borrar. */
export const Types = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {TYPES.map((type) => (
        <IconButton key={type} type={type} icon={<Plus />} aria-label={`Nuevo, ${type}`} />
      ))}
    </div>
  ),
});

/** Los tres tamaños. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {SIZES.map((size) => (
        <IconButton key={size} size={size} icon={<Plus />} aria-label={`Nuevo, ${size}`} />
      ))}
    </div>
  ),
});

/** Los cinco tipos, deshabilitados. */
export const Disabled = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {TYPES.map((type) => (
        <IconButton key={type} type={type} disabled icon={<Plus />} aria-label={`Nuevo, ${type}`} />
      ))}
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <div className="flex gap-3">
      <IconButton icon={<Plus />} aria-label="Nuevo" />
      <IconButton type="tertiary" icon={<Plus />} aria-label="Agregar" />
    </div>
  ),
});

/** Alto de cada tamaño, foco con teclado y clic. No sale en la barra lateral ni en la página. */
export const TestButton = meta.story({
  tags: ["!dev", "!autodocs"],
  args: { onClick: fn() },
  render: (args) => (
    <div className="flex items-center gap-4">
      <IconButton {...args} />
      <IconButton {...args} disabled data-testid="disabled" />
      {TYPES.flatMap((type) => SIZES.map((size) => <IconButton key={type + size} {...args} type={type} size={size} data-testid={`${type}-${size}`} />))}
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const [button] = canvas.getAllByRole("button");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button!).outlineWidth).toBe("2px");
    // Su nombre se ve al llegar con el teclado o el mouse, y se quita al pulsarlo.
    const box = () => document.querySelector("[data-side]");
    await expect(box()).toHaveTextContent("Nuevo paciente");
    await expect(button).not.toHaveAttribute("aria-describedby");
    await userEvent.keyboard("{Enter}");
    await expect(box()).toBeNull();
    await userEvent.unhover(button!);
    await userEvent.hover(button!);
    await waitFor(() => expect(box()).toHaveTextContent("Nuevo paciente"));
    await userEvent.click(button!);
    await expect(box()).toBeNull();
    await expect(args.onClick).toHaveBeenCalledTimes(2);
    await expect(canvas.getByTestId("disabled")).toBeDisabled();
    for (const type of TYPES) {
      for (const [size, px] of [["sm", 28], ["md", 36], ["lg", 44]] as const) {
        const box = canvas.getByTestId(`${type}-${size}`);
        await expect(box.offsetHeight).toBe(px);
        await expect(box.offsetWidth).toBe(px);
      }
    }
  },
});
