import { expect, fireEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { AvatarGroup } from "./AvatarGroup";

const TEAM = [
  { personId: "1040", firstName: "Ana", lastName: "Ruiz" },
  { personId: "1047", firstName: "Marco", lastName: "Díaz" },
  { personId: "1054", firstName: "Julia", lastName: "Peña" },
  { personId: "1050", firstName: "Óscar", lastName: "Ñáñez" },
  { personId: "1042", firstName: "Claudia Patricia", lastName: "Rodríguez Gómez" },
  { personId: "1045", firstName: "Juan", lastName: "de la Cruz" },
];

const meta = preview.meta({
  title: "Components/People/AvatarGroup",
  component: AvatarGroup,
  parameters: {
    docs: { description: { component: "Muestra quiénes participan en algo cuando no caben sus nombres: el equipo de una atención o los responsables de una actividad." } },
  },
  args: { "aria-label": "Responsables", avatars: TEAM.slice(0, 3) },
  argTypes: {
    avatars: {
      control: "object",
      description: "Las personas, todas y en orden de importancia. El componente dibuja los círculos y cuenta el «+N». Obligatoria.",
      table: { type: { summary: "{ personId, firstName, lastName? }[]" } },
    },
    "aria-label": { control: "text", description: "Qué son: «Responsables». No se ve: el componente le añade los nombres. Obligatoria.", table: { type: { summary: "string" } } },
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

/** Con cinco personas o más, tres círculos y «+N» con las que faltan. */
export const More = meta.story({ args: { avatars: TEAM } });

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({ args: { avatars: TEAM } });

/** Cuántos círculos hay, sus medidas y el nombre del grupo. No sale en la barra lateral ni en la página. */
export const TestAvatarGroup = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex flex-col items-start gap-2">
      {[1, 4, 5, 6].map((count) => <AvatarGroup key={count} aria-label={`Equipo ${count}`} avatars={TEAM.slice(0, count)} data-testid={count} />)}
      <AvatarGroup aria-label="Muchos" avatars={Array.from({ length: 103 }, (_, i) => ({ personId: i, firstName: "Ana" }))} data-testid="many" />
      <AvatarGroup aria-label="Sin nombre" avatars={[TEAM[0]!, { personId: 7, firstName: " " }, TEAM[1]!]} data-testid="unnamed" />
      <div className="flex w-24">
        <AvatarGroup aria-label="Estrecho" avatars={TEAM} data-testid="narrow" />
      </div>
      <div data-testid="empty">
        <AvatarGroup aria-label="Nadie" avatars={[]} />
        <AvatarGroup aria-label="Nadie" avatars={[{ personId: 7, firstName: "" }]} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const group = (id: string) => canvas.getByTestId(id);
    const letters = (id: string) => [...group(id).children].map((circle) => circle.textContent);
    // Una letra por persona; hasta cuatro, todas.
    await expect(letters("1")).toEqual(["A"]);
    await expect(letters("4")).toEqual(["A", "M", "J", "Ó"]);
    await expect(letters("5")).toEqual(["A", "M", "J", "+2"]);
    await expect(letters("6")).toEqual(["A", "M", "J", "+3"]);
    await expect(letters("many").at(-1)).toBe("+100");
    // Quien no tiene nombre no se dibuja ni se cuenta.
    await expect(letters("unnamed")).toEqual(["A", "M"]);
    await expect(group("empty")).toBeEmptyDOMElement();

    // 36 px por círculo y 12 de superposición.
    await expect([group("1").offsetWidth, group("1").offsetHeight]).toEqual([36, 36]);
    for (const id of ["4", "6", "narrow"]) await expect([group(id).offsetWidth, group(id).offsetHeight]).toEqual([108, 36]);
    const inner = group("4").firstElementChild!.firstElementChild as HTMLElement;
    await expect([inner.offsetWidth, inner.offsetHeight]).toEqual([32, 32]);
    const more = group("many").lastElementChild!.firstElementChild!;
    const range = document.createRange();
    range.selectNodeContents(more);
    await expect(range.getBoundingClientRect().width).toBeLessThan(32);
    // Cada uno queda encima del anterior.
    const second = group("4").children[1]!.getBoundingClientRect();
    await expect(group("4").children[1]).toContainElement(document.elementFromPoint(second.left + 6, second.top + 18) as HTMLElement);

    await expect(group("4")).toBe(canvas.getByRole("img", { name: "Equipo 4: Ana Ruiz, Marco Díaz, Julia Peña y Óscar Ñáñez" }));
    // También los nombres del «+N».
    await expect(group("5")).toHaveAccessibleName("Equipo 5: Ana Ruiz, Marco Díaz, Julia Peña, Óscar Ñáñez y Claudia Patricia Rodríguez Gómez");
    await expect(group("1")).toHaveAccessibleName("Equipo 1: Ana Ruiz");
  },
});

/** Un solo tooltip y una sola parada de teclado, suelto y dentro de un botón. No sale en la barra lateral ni en la página. */
export const TestTooltip = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex flex-col items-start gap-6">
      <AvatarGroup aria-label="Responsables" avatars={TEAM.slice(0, 5)} data-testid="alone" />
      <button type="button" className="rounded-xl focus-visible:outline-2 focus-visible:outline-focus">
        <span className="sr-only">Ver todos.</span>
        <AvatarGroup aria-label="Equipo" avatars={TEAM.slice(0, 2)} data-testid="inside" />
      </button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const names = "Ana Ruiz, Marco Díaz, Julia Peña, Óscar Ñáñez y Claudia Patricia Rodríguez Gómez";
    const tooltip = () => document.querySelector("[data-side]");
    const alone = canvas.getByTestId("alone");
    // Un toque de verdad no deja `:focus-visible`; el de `userEvent` sí, y abriría el tooltip por el foco.
    const touch = async () => {
      await fireEvent.pointerDown(alone, { pointerType: "touch" });
      await fireEvent.click(alone);
    };
    await waitFor(() => expect(alone).toHaveAttribute("tabindex", "0"));
    await userEvent.tab();
    await expect(alone).toHaveFocus();
    await expect(getComputedStyle(alone).outlineWidth).toBe("2px");
    await expect(tooltip()).toHaveTextContent(names);
    await userEvent.keyboard("{Escape}");
    await expect(tooltip()).toBeNull();

    // La siguiente parada ya es el botón, no otro círculo.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Ver todos. Equipo: Ana Ruiz y Marco Díaz" })).toHaveFocus();
    await expect(canvas.getByTestId("inside")).not.toHaveAttribute("tabindex");
    await expect(tooltip()).toHaveTextContent("Ana Ruiz y Marco Díaz");
    await userEvent.tab();
    await expect(tooltip()).toBeNull();

    // Pasar de un círculo a otro no lo cierra ni abre otro.
    await userEvent.hover(alone.children[0]!);
    await waitFor(() => expect(tooltip()).toHaveTextContent(names));
    await userEvent.hover(alone.children[3]!);
    await expect(document.querySelectorAll("[data-side]")).toHaveLength(1);
    await userEvent.unhover(alone.children[3]!);
    await waitFor(() => expect(tooltip()).toBeNull());

    await touch();
    await expect(tooltip()).toHaveTextContent(names);
    await touch();
    await expect(tooltip()).toBeNull();
  },
});
