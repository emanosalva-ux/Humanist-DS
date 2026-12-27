import { useRef, useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { BadgeFilter } from "./BadgeFilter";

const meta = preview.meta({
  title: "Components/Status and feedback/BadgeFilter",
  component: BadgeFilter,
  parameters: {
    docs: { description: { component: "Muestra un filtro o un orden aplicado a una lista, con una × para quitarlo." } },
  },
  args: { children: "Estado: Vencida", onRemove: fn() },
  argTypes: {
    children: { control: "text", description: "El filtro o el orden, con su valor.", table: { type: { summary: "ReactNode" } } },
    onRemove: { control: false, description: "Qué hace la ×. La app quita el filtro o el orden y actualiza los resultados.", table: { type: { summary: "() => void" } } },
    type: { control: "select", options: ["filter", "sort"], description: "Si es un filtro o un orden. Cambia el icono.", table: { type: { summary: "filter | sort" }, defaultValue: { summary: "filter" } } },
    removeLabel: { control: "text", description: "El nombre de la × para los lectores de pantalla. Detrás se lee el texto.", table: { type: { summary: "string" }, defaultValue: { summary: "Quitar" } } },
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

/** Un filtro y un orden: cada uno trae su icono. */
export const Types = meta.story({
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <BadgeFilter {...args} type="filter">Estado: Vencida</BadgeFilter>
      <BadgeFilter {...args} type="sort">Orden: más recientes</BadgeFilter>
    </div>
  ),
});

const FILTERS = ["Estado: Vencida", "Sede: Norte", "Modalidad: Virtual"];

/** Varios filtros: al quitar uno, el foco pasa al siguiente. */
export const Group = meta.story({
  render: function Filters() {
    const [filters, setFilters] = useState(FILTERS);
    const list = useRef<HTMLUListElement>(null);
    const remove = (index: number) => {
      const buttons = list.current?.querySelectorAll("button");
      (buttons?.[index + 1] ?? buttons?.[index - 1])?.focus();
      setFilters(filters.filter((_, i) => i !== index));
    };
    return (
      <ul ref={list} aria-label="Filtros aplicados" className="flex flex-wrap gap-2">
        {filters.map((filter, i) => (
          <li key={filter} className="flex max-w-full">
            <BadgeFilter onRemove={() => remove(i)}>{filter}</BadgeFilter>
          </li>
        ))}
      </ul>
    );
  },
});

/** Vista previa de la página Catalog. */
export const Catalog = Default.extend({});

/** Medidas, nombre, teclado, foco y corte del texto. No sale en la barra lateral ni en la página. */
export const TestBadgeFilter = meta.story({
  tags: ["!dev", "!autodocs"],
  render: (args) => (
    <div>
      <BadgeFilter {...args} data-testid="filter" />
      <div className="w-40"><BadgeFilter {...args} data-testid="long">Profesional: María Fernanda Rodríguez</BadgeFilter></div>
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const filter = canvas.getByTestId("filter");
    const remove = canvas.getByRole("button", { name: "Quitar Estado: Vencida" });
    await expect(filter.offsetHeight).toBe(28);
    await expect([remove.offsetWidth, remove.offsetHeight]).toEqual([24, 24]);
    await userEvent.tab();
    await expect(remove).toHaveFocus();
    await expect(getComputedStyle(filter).outlineWidth).toBe("2px");
    await expect(getComputedStyle(filter).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await userEvent.click(remove);
    await expect(args.onRemove).toHaveBeenCalledTimes(3);
    // Con un texto largo, el filtro no pasa de su contenedor y la × sigue entera.
    const long = canvas.getByTestId("long");
    await expect(long.offsetWidth).toBe(160);
    const box = long.querySelector("button")!.getBoundingClientRect();
    await expect(box.width).toBe(24);
    await expect(box.right).toBeLessThanOrEqual(long.getBoundingClientRect().right);
    // El foco de la × muestra el texto entero, sin otra parada del teclado.
    await userEvent.tab();
    await expect(long.querySelector("button")).toHaveFocus();
    await expect(document.querySelector("[data-side]")).toHaveTextContent("Profesional: María Fernanda Rodríguez");
    await expect(long.querySelector("[tabindex]")).toBeNull();
  },
});
