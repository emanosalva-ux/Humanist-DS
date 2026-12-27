import { expect, fn, screen, waitFor, within } from "storybook/test";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import preview from "../../../.storybook/preview";
import { Button } from "../Button/Button";
import { Divider } from "../Divider/Divider";
import { IconButton } from "../IconButton/IconButton";
import { ContextualMenuItem } from "./ContextualMenuItem";
import { ContextualMenuSubmenu } from "./ContextualMenuSubmenu";
import { ContextualMenu } from "./ContextualMenu";

const meta = preview.meta({
  title: "Components/Actions and navigation/ContextualMenu",
  component: ContextualMenu,
  parameters: {
    docs: { description: { component: "Reúne acciones y enlaces secundarios en un menú que se abre desde un botón, como las opciones de una fila." } },
  },
  args: {
    trigger: <IconButton type="tertiary" icon={<Ellipsis />} aria-label="Opciones de la agenda" />,
    children: [
      <ContextualMenuItem key="1" hotkey="Shift+A">Activar / Desactivar</ContextualMenuItem>,
      <ContextualMenuItem key="2" hotkey="Shift+E">Exportar</ContextualMenuItem>,
      <Divider key="divider" />,
      <ContextualMenuItem key="3" as="a" href="#registro">Ir al registro de seguridad</ContextualMenuItem>,
    ],
  },
  argTypes: {
    trigger: { control: false, description: "El `Button` o `IconButton` que lo abre. Obligatoria.", table: { type: { summary: "ReactElement" } } },
    align: { control: "select", options: ["start", "end"], description: "Con qué lado del botón se alinea.", table: { type: { summary: "start | end" }, defaultValue: { summary: "start" } } },
    children: { control: false, description: "Las opciones: `ContextualMenuItem`, `ContextualMenuSubmenu` y `Divider`.", table: { type: { summary: "ReactNode" } } },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
});

/** El menú de una fila. Es el que más se repite: empieza por él. */
export const Default = meta.story();

/** Unas opciones con icono y otras sin él: los textos quedan alineados. */
export const MixedIcons = meta.story({
  args: {
    children: [
      <ContextualMenuItem key="7" iconLeft={<Pencil />}>Editar nombre</ContextualMenuItem>,
      <ContextualMenuItem key="8" hotkey="Shift+A">Activar / Desactivar</ContextualMenuItem>,
      <Divider key="divider" />,
      <ContextualMenuItem key="9" type="destructive" iconLeft={<Trash2 />}>Eliminar agenda</ContextualMenuItem>,
    ],
  },
});

/** Una opción que abre otro menú al lado. */
export const Submenu = meta.story({
  args: {
    trigger: <Button type="secondary">Opciones</Button>,
    children: [
      <ContextualMenuItem key="editar">Editar nombre</ContextualMenuItem>,
      <ContextualMenuSubmenu key="exportar" label="Exportar">
        <ContextualMenuItem>PDF</ContextualMenuItem>
        <ContextualMenuItem>Excel</ContextualMenuItem>
        <ContextualMenuItem>CSV</ContextualMenuItem>
        <ContextualMenuItem>Texto plano</ContextualMenuItem>
      </ContextualMenuSubmenu>,
      <ContextualMenuItem key="activar">Activar / Desactivar</ContextualMenuItem>,
    ],
  },
});

/** Una opción que lleva a otra página y otra deshabilitada. */
export const LinksAndDisabled = meta.story({
  args: {
    trigger: <Button type="secondary">Opciones</Button>,
    children: [
      <ContextualMenuItem key="registro" as="a" href="#registro">Ir al registro de seguridad</ContextualMenuItem>,
      <ContextualMenuItem key="exportar" disabled>Exportar</ContextualMenuItem>,
    ],
  },
});

const onSelect = fn();
const onRow = fn();

/** Teclado, mouse, atajos, submenú y posición. No sale en la barra lateral ni en la página. */
export const TestMenu = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    // Como en una fila que se puede pulsar: usar el menú no debe pulsar la fila.
    <div onClick={onRow} onKeyDown={onRow} className="flex justify-between">
      <ContextualMenu trigger={<Button type="secondary" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>Opciones</Button>}>
        <ContextualMenuItem iconLeft={<Pencil />} onSelect={() => onSelect("editar")}>Editar</ContextualMenuItem>
        <ContextualMenuItem disabled onSelect={() => onSelect("disabled")}>Deshabilitada</ContextualMenuItem>
        <ContextualMenuSubmenu label="Imprimir">
          <ContextualMenuItem onSelect={() => onSelect("pdf")}>PDF</ContextualMenuItem>
          <ContextualMenuItem onSelect={() => onSelect("excel")}>Excel</ContextualMenuItem>
        </ContextualMenuSubmenu>
        <Divider />
        <ContextualMenuItem type="destructive" hotkey="Shift+E" onSelect={() => onSelect("eliminar")}>Último</ContextualMenuItem>
      </ContextualMenu>
      <ContextualMenu trigger={<IconButton icon={<Ellipsis />} aria-label="Borde" />}>
        <ContextualMenuItem>Única</ContextualMenuItem>
      </ContextualMenu>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    onSelect.mockClear();
    onRow.mockClear();
    const button = canvas.getByRole("button", { name: "Opciones" });
    const item = (name: string) => screen.getByRole("menuitem", { name });
    const closed = () => expect(screen.queryByRole("menu")).toBeNull();
    await expect(button).toHaveAttribute("aria-expanded", "false");

    // Teclado: abre en la primera, salta la deshabilitada, da la vuelta y busca sin tildes.
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("menu", { name: "Opciones" })).toBeVisible());
    await expect(screen.getByRole("separator")).toBeVisible();
    await expect(item("Editar")).toHaveFocus();
    await expect(item("Editar").offsetHeight).toBe(36);
    await expect(item("Deshabilitada")).toBeDisabled();
    await expect(item("Último")).toHaveAttribute("aria-keyshortcuts", "Shift+E");
    await userEvent.keyboard("{ArrowDown}");
    await expect(item("Imprimir")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(item("Editar")).toHaveFocus();
    await userEvent.keyboard("u");
    await expect(item("Último")).toHaveFocus();
    // Con un icono en el menú, los textos quedan alineados.
    const label = (name: string) => item(name).querySelector("[data-label]")!.getBoundingClientRect().left;
    await expect(label("Último")).toBe(label("Editar"));

    // Submenú con el teclado.
    await userEvent.keyboard("i{ArrowRight}");
    await expect(item("PDF")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(item("Imprimir")).toHaveFocus();
    await expect(screen.queryByRole("menuitem", { name: "PDF" })).toBeNull();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}{Enter}");
    await expect(onSelect).toHaveBeenLastCalledWith("excel");
    await closed();
    await expect(button).toHaveFocus();

    // Esc y atajo, también desde un submenú.
    await userEvent.keyboard("{ArrowUp}");
    await expect(item("Último")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}i{ArrowRight}{Shift>}E{/Shift}");
    await expect(onSelect).toHaveBeenLastCalledWith("eliminar");
    await closed();

    // Mouse: el submenú se abre al pasar por su opción, y al ir a otra se cierra.
    await userEvent.click(button);
    await expect(screen.getByRole("menu")).toHaveFocus();
    await userEvent.hover(item("Imprimir"));
    await waitFor(() => expect(item("PDF")).toBeVisible());
    const [main, sub] = screen.getAllByRole("menu").map((m) => m.getBoundingClientRect());
    await expect(Math.round(sub!.left - main!.right)).toBe(4);
    await expect(item("Imprimir")).toHaveAttribute("aria-expanded", "true");
    await userEvent.hover(item("Editar"));
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "PDF" })).toBeNull());
    await userEvent.hover(item("Imprimir"));
    await waitFor(() => expect(item("PDF")).toBeVisible());
    await userEvent.click(item("PDF"));
    await expect(onSelect).toHaveBeenLastCalledWith("pdf");
    await closed();

    // Pulsar fuera lo cierra. Elegir y teclear no llega a la fila.
    await expect(onSelect).toHaveBeenCalledTimes(3);
    await expect(onRow).not.toHaveBeenCalled();
    await userEvent.click(button);
    await userEvent.click(document.body);
    await closed();

    // Pegado al borde derecho, no se sale de la ventana.
    await userEvent.click(canvas.getByRole("button", { name: "Borde" }));
    const box = within(document.body).getByRole("menu").getBoundingClientRect();
    await expect(box.right).toBeLessThanOrEqual(document.documentElement.clientWidth - 7);
    await userEvent.keyboard("{Escape}");
    // Queda abierto para que axe lo revise.
    await userEvent.click(button);
    await userEvent.click(item("Imprimir"));
    await waitFor(() => expect(item("PDF")).toBeVisible());
  },
});
