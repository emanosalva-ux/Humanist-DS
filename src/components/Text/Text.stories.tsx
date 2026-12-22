import { type ComponentProps, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { TYPE_VARIANTS } from "../../tokens/type-variants";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { Text } from "./Text";

const LONG = "Atención de medicina general para pacientes con seguimiento por riesgo cardiovascular en la sede El Rosario";
const FOREGROUNDS = Object.keys(FOREGROUND_CLASSES) as Foreground[];

/** Las combinaciones de tamaño y peso salen de type-variants.ts: aquí el tipo no las conoce una a una. */
const variants = Object.entries(TYPE_VARIANTS).flatMap(([size, list]) =>
  list.map(({ weight }) => ({ size, weight }) as Pick<ComponentProps<typeof Text>, "size" | "weight">),
);

const meta = {
  title: "Text/Text",
  component: Text,
  parameters: {
    docs: { description: { component: "Muestra texto con los tamaños, pesos y colores del sistema, y lo corta si no cabe." } },
  },
  args: { children: "Próxima cita: 06/11/2026, 8:30" },
  argTypes: {
    children: { control: "text", description: "El texto." },
    size: {
      control: "select",
      options: ["lg", "base", "sm", "xs"],
      description: "Tamaño del texto.",
      table: { type: { summary: "lg | base | sm | xs" }, defaultValue: { summary: "base" } },
    },
    weight: {
      control: "select",
      options: ["normal", "medium", "semibold", "bold"],
      description: "Peso. Solo los que existen para cada tamaño: TypeScript rechaza los demás.",
      table: { type: { summary: "normal | medium | semibold | bold" }, defaultValue: { summary: "normal; en xs, medium" } },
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
    mono: {
      control: "boolean",
      description: "Usa la fuente mono. Solo para identificadores y códigos, y solo con peso normal.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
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
      <div className="bg-page-1 p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Catalog: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Text size="lg" weight="semibold">Texto destacado</Text>
      <Text>Cuerpo por defecto</Text>
      <Text size="xs" foreground="caption">Metadatos</Text>
    </div>
  ),
};

/** Cada tamaño con los pesos que existen para él. */
export const SizesAndWeights: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {variants.map((v) => (
        <Text key={`${v.size}-${v.weight}`} as="p" {...(v as object)}>
          {v.size} · {v.weight}
        </Text>
      ))}
    </div>
  ),
};

/** Los colores disponibles. `inherit` toma el del contenedor: así va el texto sobre un fondo sólido. */
export const Foregrounds: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {FOREGROUNDS.filter((f) => f !== "inherit").map((f) => (
        <Text key={f} as="p" foreground={f}>
          {f}
        </Text>
      ))}
      <div className="rounded-md bg-action-base-solid p-4 text-action-on-base">
        <Text foreground="inherit">inherit</Text>
      </div>
    </div>
  ),
};

/** Mono solo para identificadores y códigos. */
export const Mono: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Text as="p">
        Historia clínica <Text mono foreground="inherit">HC-004518</Text>
      </Text>
      <Text as="p" size="xs" foreground="caption">
        Lote <Text size="xs" mono foreground="inherit">L1O0-8821</Text>
      </Text>
    </div>
  ),
};

/** El mismo texto cortado en una y en dos líneas, y sin cortar. */
export const MaxLines: Story = {
  render: () => (
    <div className="flex w-sidebar flex-col gap-4">
      <Text maxLines={1}>{LONG}</Text>
      <Text maxLines={2}>{LONG}</Text>
      <Text>{LONG}</Text>
    </div>
  ),
};

// ── Pruebas en navegador: no salen en la barra lateral ni en la página ─────────
const testOnly = ["!dev", "!autodocs"];
const lineHeight = (el: Element) => parseFloat(getComputedStyle(el).lineHeight);
/** Espera dos fotogramas: lo que tardan los observadores en medir y React en pintar. */
const settle = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

const ELEMENTS = ["span", "p", "div", "label", "small", "strong", "em", "li", "dt", "dd"] as const;

/** Corta igual con cualquier etiqueta, y la etiqueta no cambia ni el tamaño ni el peso. */
export const TestElements: Story = {
  tags: testOnly,
  parameters: { a11y: { test: "off" } }, // li, dt y dd sueltos: solo se mide el corte.
  render: () => (
    <div className="w-sidebar">
      {ELEMENTS.map((as) => (
        <Text key={as} as={as} size="sm" maxLines={2} data-testid={as}>
          {LONG}
        </Text>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const as of ELEMENTS) {
      const el = canvas.getByTestId(as);
      await waitFor(() => expect(el).toHaveAttribute("title", LONG));
      expect(el.clientHeight, as).toBe(2 * lineHeight(el));
      expect(getComputedStyle(el).fontSize, as).toBe("14px");
      expect(getComputedStyle(el).fontWeight, as).toBe("400");
    }
  },
};

/** `title` solo aparece cuando el texto se corta, y un `title` propio se respeta. */
export const TestTitle: Story = {
  tags: testOnly,
  render: () => (
    <div className="w-sidebar">
      <Text as="p" maxLines={1} data-testid="cortado">{LONG}</Text>
      <Text as="p" maxLines={1} data-testid="cabe">Corto</Text>
      <Text as="p" data-testid="sin-corte">{LONG}</Text>
      <Text as="p" maxLines={1} title="Propio" data-testid="propio">{LONG}</Text>
      <Text as="p" maxLines={1} data-testid="palabra">{"HC".repeat(80)}</Text>
      <Text as="p" maxLines={1} data-testid="anidado">
        Historia <Text mono>{"0".repeat(80)}</Text>
      </Text>
    </div>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByTestId("cortado")).toHaveAttribute("title", LONG));
    await settle();
    expect(canvas.getByTestId("cabe")).not.toHaveAttribute("title");
    expect(canvas.getByTestId("sin-corte")).not.toHaveAttribute("title");
    expect(canvas.getByTestId("propio")).toHaveAttribute("title", "Propio");
    expect(canvas.getByTestId("palabra")).toHaveAttribute("title", "HC".repeat(80));
    expect(canvas.getByTestId("anidado")).toHaveAttribute("title", `Historia ${"0".repeat(80)}`);
    const cut = canvas.getByTestId("cortado");
    expect(cut.clientHeight).toBe(lineHeight(cut));
  },
};

function Changing() {
  const [wide, setWide] = useState(false);
  const [text, setText] = useState(LONG);
  const [lines, setLines] = useState(1);
  return (
    <div>
      <div className={wide ? "w-max" : "w-sidebar"}>
        <Text maxLines={lines} data-testid="texto">{text}</Text>
      </div>
      <button type="button" onClick={() => setWide(!wide)}>Ancho</button>
      <button type="button" onClick={() => setText(`Otra ${LONG}`)}>Texto largo</button>
      <button type="button" onClick={() => setText("Corto")}>Texto corto</button>
      <button type="button" onClick={() => setLines(20)}>Más líneas</button>
    </div>
  );
}

/** `title` se actualiza al cambiar el ancho, el contenido y el número de líneas. */
export const TestChanges: Story = {
  tags: testOnly,
  render: () => <Changing />,
  play: async ({ canvas }) => {
    const el = canvas.getByTestId("texto");
    const click = (name: string) => userEvent.click(canvas.getByRole("button", { name }));
    const titleIs = (title: string) => waitFor(() => expect(el).toHaveAttribute("title", title));
    const noTitle = () => waitFor(() => expect(el).not.toHaveAttribute("title"));

    await titleIs(LONG);
    await click("Ancho");
    await noTitle();
    await click("Ancho");
    await titleIs(LONG);
    await click("Texto largo");
    await titleIs(`Otra ${LONG}`);
    await click("Más líneas");
    await noTitle();
    await click("Texto corto");
    await noTitle();
  },
};

function WithRef() {
  const [tag, setTag] = useState("");
  return (
    <div>
      <Text as="label" htmlFor="campo" ref={(el) => { if (el) setTag(`${el.tagName} ${el.htmlFor}`); }}>
        Nombre
      </Text>
      <input id="campo" />
      <output>{tag}</output>
    </div>
  );
}

/** `ref` da el elemento real y `htmlFor` enlaza la etiqueta con su campo. */
export const TestLabelAndRef: Story = {
  tags: testOnly,
  render: () => <WithRef />,
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("LABEL campo"));
    await userEvent.click(canvas.getByText("Nombre"));
    expect(canvas.getByRole("textbox", { name: "Nombre" })).toHaveFocus();
  },
};
