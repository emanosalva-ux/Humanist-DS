import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Text } from "../Text/Text";
import { Link } from "./Link";

const WCAG = "https://www.w3.org/WAI/WCAG22/quickref/";

const meta = {
  title: "Components/Link",
  component: Link,
  parameters: {
    docs: { description: { component: "Lleva a otra página, a otra parte de la misma o a un sitio externo." } },
  },
  args: { children: "Ver historia clínica", href: "#historia" },
  argTypes: {
    children: { control: "text", description: "El texto: dice a dónde lleva.", table: { type: { summary: "ReactNode" } } },
    href: { control: "text", description: "La dirección. Obligatoria.", table: { type: { summary: "string" } } },
    external: {
      control: "boolean",
      description: "Abre otra pestaña. Añade un icono y lo avisa a los lectores de pantalla.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    foreground: {
      control: "select",
      options: ["link", "inherit"],
      description: "Color. `inherit` toma el del elemento que lo contiene, para fondos de color.",
      table: { type: { summary: "link | inherit" }, defaultValue: { summary: "link" } },
    },
    as: {
      control: false,
      description: "`a`, o el componente de enlace del router de la app. No cambia el aspecto.",
      table: { type: { summary: "a | componente" }, defaultValue: { summary: "a" } },
    },
  },
  decorators: [
    (Story) => (
      <div className="bg-primary p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Dentro de una frase toma el tamaño y el peso del texto. */
export const InText: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Text as="p">
        Revisa la <Link href="#historia">historia clínica</Link> antes de firmar.
      </Text>
      <Text as="p" size="sm">
        Revisa la <Link href="#historia">historia clínica</Link> antes de firmar.
      </Text>
      <Text as="p" size="xs" foreground="caption">
        Revisa la <Link href="#historia">historia clínica</Link> antes de firmar.
      </Text>
    </div>
  ),
};

/** Fuera de una frase, `Text` le da el tamaño. */
export const Standalone: Story = {
  render: () => (
    <Text size="sm">
      <Link href="#citas">Ver todas las citas</Link>
    </Text>
  ),
};

/** Lleva a otro sitio y abre otra pestaña. */
export const External: Story = {
  render: () => (
    <Link href={WCAG} external>
      Guía rápida de WCAG
    </Link>
  ),
};

/** Sobre un fondo de color, toma el color del texto. */
export const OnColor: Story = {
  render: () => (
    <div>
      <div className="rounded-md bg-brand p-4 text-on-brand">
        <Text foreground="inherit">
          Hay una versión nueva. <Link href="#novedades" foreground="inherit">Ver las novedades</Link>
        </Text>
      </div>
    </div>
  ),
};

/** Vista previa de la página Catalog. */
export const Catalog: Story = {
  render: () => <Link href="#historia">Ver historia clínica</Link>,
};

/** Hace de enlace de un router: recibe `to` en lugar de `href`. */
function RouterLink({ to, ...rest }: { to: string; className?: string; children?: React.ReactNode }) {
  return <a href={`#router${to}`} {...rest} />;
}

/** Nombre accesible, foco con teclado, estilo heredado y enlace de un router. No sale en la barra lateral ni en la página. */
export const TestLink: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="flex flex-col gap-6 bg-brand text-on-brand">
      <div className="bg-primary p-4 text-default">
        <Text as="p" size="sm" weight="bold" data-testid="texto">
          Revisa la <Link href="#historia">historia</Link>
        </Text>
        <Link href={WCAG} external>Guía</Link>
        <Link as={RouterLink} to="/citas">Citas</Link>
      </div>
      <Link href="#novedades" foreground="inherit">Novedades</Link>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "historia" });
    const text = getComputedStyle(canvas.getByTestId("texto"));
    const style = getComputedStyle(link);
    for (const prop of ["fontSize", "fontWeight", "letterSpacing", "lineHeight"] as const) await expect(style[prop], prop).toBe(text[prop]);
    await expect(style.textDecorationLine).toBe("underline");
    await expect(style.color).not.toBe(text.color);
    await expect(link).not.toHaveAttribute("target");
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(style.outlineWidth).toBe("2px");

    const external = canvas.getByRole("link", { name: "Guía (se abre en otra pestaña)" });
    await expect(external).toHaveAttribute("target", "_blank");
    await expect(external).toHaveAttribute("rel", "noopener noreferrer");

    await expect(canvas.getByRole("link", { name: "Citas" })).toHaveAttribute("href", "#router/citas");

    const inherited = canvas.getByRole("link", { name: "Novedades" });
    await expect(getComputedStyle(inherited).color).toBe(getComputedStyle(inherited.parentElement!).color);
  },
};
