import { expect, fireEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Text } from "../Text/Text";
import { Avatar } from "./Avatar";

const SIZES = ["xs", "sm", "md", "lg"] as const;

const meta = preview.meta({
  title: "Components/People/Avatar",
  component: Avatar,
  parameters: {
    docs: { description: { component: "Identifica a una persona en poco espacio con sus iniciales y un color. Acompaña a su nombre, no lo sustituye." } },
  },
  args: { personId: "1042", firstName: "Claudia Patricia", lastName: "Rodríguez Gómez" },
  argTypes: {
    firstName: { control: "text", description: "Los nombres de la persona. Obligatoria.", table: { type: { summary: "string" } } },
    lastName: { control: "text", description: "Los apellidos. Con `firstName` salen las iniciales, el tooltip y lo que dice el lector de pantalla.", table: { type: { summary: "string" } } },
    personId: { control: "text", description: "Identificador de la persona en el sistema. De él sale el color. Obligatoria.", table: { type: { summary: "string | number" } } },
    size: { control: "select", options: SIZES, description: "Tamaño: 24, 32, 40 o 48 px.", table: { type: { summary: SIZES.join(" | ") }, defaultValue: { summary: "md" } } },
    showTooltip: { control: "boolean", description: "Muestra el nombre en un tooltip. Solo si no está escrito al lado.", table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } } },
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

/** Lo normal: junto al nombre de la persona. */
export const WithName = meta.story({
  render: () => (
    <div className="flex items-center gap-2">
      <Avatar personId="1042" firstName="Claudia Patricia" lastName="Rodríguez Gómez" />
      <Text>Claudia Patricia Rodríguez Gómez</Text>
    </div>
  ),
});

/** Donde no cabe el nombre: sale al pasar el mouse, al llegar con el teclado o al tocarlo. */
export const WithTooltip = meta.story({ args: { showTooltip: true } });

/** Los seis colores. Cada persona tiene siempre el suyo. */
export const Colors = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Avatar personId="1040" firstName="Ana" lastName="Ruiz" showTooltip />
      <Avatar personId="1047" firstName="Marco" lastName="Díaz" showTooltip />
      <Avatar personId="1054" firstName="Julia" lastName="Peña" showTooltip />
      <Avatar personId="1050" firstName="Óscar" lastName="Ñáñez" showTooltip />
      <Avatar personId="1042" firstName="Claudia" lastName="Rodríguez" showTooltip />
      <Avatar personId="1045" firstName="Juan" lastName="de la Cruz" showTooltip />
    </div>
  ),
});

/** Los cuatro tamaños: 24, 32, 40 y 48 px. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar size="xs" personId="1047" firstName="Marco" lastName="Díaz" showTooltip />
      <Avatar size="sm" personId="1047" firstName="Marco" lastName="Díaz" showTooltip />
      <Avatar size="md" personId="1047" firstName="Marco" lastName="Díaz" showTooltip />
      <Avatar size="lg" personId="1047" firstName="Marco" lastName="Díaz" showTooltip />
    </div>
  ),
});

/** Vista previa de la página Catalog. */
export const Catalog = meta.story({
  render: () => (
    <div className="flex items-center gap-2">
      <Avatar personId="1040" firstName="Ana" lastName="Ruiz" />
      <Text>Ana Ruiz</Text>
    </div>
  ),
});

/** Medidas, letras y nombres vacíos. No sale en la barra lateral ni en la página. */
export const TestAvatar = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div>
      {SIZES.map((size) => (
        <div key={size} className="flex w-20 items-center gap-2">
          <Avatar size={size} personId="secreto-7" firstName="Walter" lastName="Mejía" data-testid={size} className="mt-1" />
          <Text>Walter Mejía de la Hoz y Santamaría</Text>
        </div>
      ))}
      <div data-testid="empty">
        <Avatar personId="1" firstName="" />
        <Avatar personId="1" firstName="  " lastName="" showTooltip />
        <Avatar personId="1" firstName="1234" lastName="—" showTooltip />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const textWidth = (element: HTMLElement) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect().width;
    };
    const px = { xs: 24, sm: 32, md: 40, lg: 48 };
    for (const size of SIZES) {
      const avatar = canvas.getByTestId(size);
      // Un nombre largo al lado no lo aplasta.
      await expect([avatar.offsetWidth, avatar.offsetHeight]).toEqual([px[size], px[size]]);
      await expect(avatar).toHaveTextContent(size === "xs" ? /^W$/ : /^WM$/);
      await expect(textWidth(avatar)).toBeLessThan(px[size] - 4);
      await expect(getComputedStyle(avatar).fontSize).toBe(size === "lg" ? "14px" : "12px");
      // Decorativo: ni se lee ni recibe el foco.
      await expect(avatar).toHaveAttribute("aria-hidden", "true");
      await expect(avatar).not.toHaveAttribute("tabindex");
      await expect(avatar).toHaveClass("mt-1");
      // Con el mismo identificador, el mismo color.
      await expect(getComputedStyle(avatar).backgroundColor).toBe(getComputedStyle(canvas.getByTestId("xs")).backgroundColor);
    }
    await expect(canvas.getByTestId("empty")).toBeEmptyDOMElement();
    // El identificador no se escribe en el HTML.
    await expect(document.body.innerHTML).not.toContain("secreto-7");

    // Con el texto ampliado al doble, el círculo y la letra crecen juntos.
    document.documentElement.style.fontSize = "32px";
    try {
      await expect(canvas.getByTestId("md").offsetWidth).toBe(80);
      await expect(getComputedStyle(canvas.getByTestId("md")).fontSize).toBe("24px");
    } finally {
      document.documentElement.style.fontSize = "";
    }
  },
});

/** El tooltip con teclado y mouse, suelto y dentro de un botón. No sale en la barra lateral ni en la página. */
export const TestTooltip = meta.story({
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex flex-col items-start gap-6">
      <Avatar personId="1042" firstName="Claudia" lastName="Rodríguez" showTooltip data-testid="alone" />
      <button type="button" className="rounded-full focus-visible:outline-2 focus-visible:outline-focus">
        <Avatar personId="1040" firstName="Ana" lastName="Ruiz" showTooltip data-testid="inside" />
      </button>
      <button type="button" className="rounded-full focus-visible:outline-2 focus-visible:outline-focus">
        <span className="sr-only">Ver el perfil de</span>
        <Avatar personId="1047" firstName="Marco" lastName="Díaz" showTooltip />
      </button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const tooltip = () => document.querySelector("[data-side]");
    const alone = canvas.getByTestId("alone");
    // Un toque de verdad no deja `:focus-visible`; el de `userEvent` sí, y abriría el tooltip por el foco.
    const touch = async () => {
      await fireEvent.pointerDown(alone, { pointerType: "touch" });
      await fireEvent.click(alone);
    };
    await expect(alone).toBe(canvas.getByRole("img", { name: "Claudia Rodríguez" }));
    await waitFor(() => expect(alone).toHaveAttribute("tabindex", "0"));

    await userEvent.tab();
    await expect(alone).toHaveFocus();
    await expect(getComputedStyle(alone).outlineWidth).toBe("2px");
    await expect(tooltip()).toHaveTextContent("Claudia Rodríguez");
    await userEvent.keyboard("{Escape}");
    await expect(tooltip()).toBeNull();
    await expect(alone).toHaveFocus();

    // Dentro de un botón no es otra parada: sale con el foco del botón y le da el nombre.
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Ana Ruiz" })).toHaveFocus();
    await expect(canvas.getByTestId("inside")).not.toHaveAttribute("tabindex");
    await expect(tooltip()).toHaveTextContent("Ana Ruiz");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Ver el perfil de Marco Díaz" })).toHaveFocus();
    await expect(tooltip()).toHaveTextContent("Marco Díaz");
    await userEvent.tab();
    await expect(tooltip()).toBeNull();

    await userEvent.hover(alone);
    await waitFor(() => expect(tooltip()).toHaveTextContent("Claudia Rodríguez"));
    await userEvent.unhover(alone);
    await waitFor(() => expect(tooltip()).toBeNull());

    // Con el dedo, un toque lo abre y otro lo cierra.
    await touch();
    await expect(tooltip()).toHaveTextContent("Claudia Rodríguez");
    await touch();
    await expect(tooltip()).toBeNull();
  },
});
