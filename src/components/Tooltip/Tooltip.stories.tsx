import { expect, screen, waitFor } from "storybook/test";
import { Info, Printer } from "lucide-react";
import preview from "../../../.storybook/preview";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import { IconButton } from "../IconButton/IconButton";
import { Tooltip } from "./Tooltip";

const PLACEMENTS = ["top", "bottom", "left", "right"] as const;
const info = (
  <button type="button" aria-label="Más información sobre el triage" className="flex cursor-pointer rounded-sm p-1 text-caption focus-visible:outline-2 focus-visible:outline-focus">
    <Icon icon={<Info />} size="sm" />
  </button>
);

const meta = preview.meta({
  title: "Components/Status and feedback/Tooltip",
  component: Tooltip,
  parameters: {
    docs: { description: { component: "Explica un elemento con un texto breve que aparece al pasar el mouse, al llegar con el teclado o al tocarlo." } },
  },
  args: { text: "Ordena la atención según la urgencia de cada paciente.", trigger: info },
  argTypes: {
    text: { control: "text", description: "La explicación. Obligatoria.", table: { type: { summary: "string" } } },
    title: { control: "text", description: "Un título corto encima del texto.", table: { type: { summary: "string" } } },
    trigger: { control: false, description: "El elemento que lo abre. Tiene que poder recibir el foco, como un `IconButton`. Obligatorio.", table: { type: { summary: "ReactElement" } } },
    placement: { control: "select", options: PLACEMENTS, description: "De qué lado aparece. Si no cabe, pasa al contrario.", table: { type: { summary: PLACEMENTS.join(" | ") }, defaultValue: { summary: "top" } } },
  },
  decorators: [
    (Story) => (
      <div className="flex justify-center bg-primary p-16">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story();

/** Con un título encima del texto. */
export const Title = meta.story({ args: { title: "Triage" } });

/** Los cuatro lados. */
export const Placements = meta.story({
  render: () => (
    <div className="flex flex-wrap justify-center gap-4">
      {PLACEMENTS.map((placement) => (
        <Tooltip key={placement} placement={placement} text="Se imprime en tamaño carta." trigger={<Button type="tertiary">{placement}</Button>} />
      ))}
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story();

/** Cómo se abre y se cierra, y dónde se coloca. No sale en la barra lateral ni en la página. */
export const TestTooltip = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex gap-4">
      <Tooltip text="Tamaño carta" title="Imprimir" trigger={<IconButton icon={<Printer />} aria-label="Imprimir orden" />} />
      <Tooltip text="A la izquierda" placement="left" trigger={<Button>Izquierda</Button>} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const print = canvas.getByRole("button", { name: "Imprimir orden" });
    const box = () => document.querySelector<HTMLElement>("[data-side]");
    await expect(print).toHaveAccessibleDescription("Imprimir. Tamaño carta");
    await expect(box()).toBeNull();

    // Teclado: se abre al llegar, `Esc` lo cierra sin mover el foco y al salir también se cierra.
    await userEvent.tab();
    await expect(box()).toHaveTextContent("Tamaño carta");
    await userEvent.keyboard("{Escape}");
    await expect(box()).toBeNull();
    await expect(print).toHaveFocus();
    await userEvent.tab();
    await expect(box()).toHaveAttribute("data-side", "left");
    await userEvent.tab();
    await expect(box()).toBeNull();

    // Mouse: se puede llevar hasta el texto sin que se cierre.
    await userEvent.hover(print);
    const text = await screen.findByText("Tamaño carta", { selector: "p" });
    await userEvent.hover(text);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(box()).not.toBeNull();
    const [from, to] = [print.getBoundingClientRect(), box()!.getBoundingClientRect()];
    // 8 de relleno, 16 de título, 4 de separación y 20 de texto: el borde no suma.
    await expect(box()!.offsetHeight).toBe(56);
    await expect(to.bottom <= from.top || to.top >= from.bottom).toBe(true);
    await userEvent.unhover(text);
    await waitFor(() => expect(box()).toBeNull());
  },
});
