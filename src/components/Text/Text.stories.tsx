import { type ComponentProps, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { TYPE_VARIANTS, isLabelVariant } from "../../tokens/type-variants";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { Button } from "../Button/Button";
import { Text } from "./Text";

const LONG = "Atención de medicina general para pacientes con seguimiento por riesgo cardiovascular en la sede El Rosario";
const FOREGROUNDS = Object.keys(FOREGROUND_CLASSES) as Foreground[];

/** Los tamaños y pesos de párrafo salen de type-variants.ts: aquí el tipo no los conoce uno a uno. */
const paragraphs = Object.entries(TYPE_VARIANTS).flatMap(([size, list]) =>
  list.filter((v) => !isLabelVariant(v)).map(({ weight }) => ({ size, weight }) as Pick<ComponentProps<typeof Text>, "size" | "weight">),
);

/**
 * Storybook no deja que las opciones de un control dependan de otro. Por eso hay un control por tamaño, todos con el nombre
 * `weight`, y solo se ve el del tamaño elegido: así no se puede elegir un peso que no existe.
 */
const weightControls = Object.fromEntries(
  Object.entries(TYPE_VARIANTS).map(([size, list]) => [
    `weight-${size}`,
    {
      name: "weight",
      if: { arg: "size", eq: size },
      control: "select" as const,
      options: list.map((v) => v.weight),
      description: list.some(isLabelVariant) ? "Peso. `semibold` es solo para el texto de botones y badges." : "Peso.",
      table: { type: { summary: list.map((v) => v.weight).join(" | ") }, defaultValue: { summary: list[0]!.weight } },
    },
  ]),
);

const meta = preview.meta({
  title: "Components/Text and icons/Text",
  component: Text,
  parameters: {
    docs: { description: { component: "Muestra cualquier texto que no sea un título: párrafos, datos, etiquetas y ayudas." } },
  },
  args: { children: "Próxima cita: 06/11/2026, 8:30" },
  argTypes: {
    children: { control: "text", description: "El texto." },
    size: {
      control: "select",
      options: ["base", "sm", "xs"],
      description: "Tamaño del texto.",
      table: { type: { summary: "base | sm | xs" }, defaultValue: { summary: "base" } },
    },
    // Oculto en Storybook, donde se ven los de weightControls. De aquí lo lee el servidor MCP.
    weight: {
      description: `Peso. Solo existen estos: ${Object.entries(TYPE_VARIANTS).map(([size, list]) => `en ${size}, ${list.map((v) => v.weight).join(", ")}`).join("; ")}. semibold es solo para el texto de los botones.`,
      table: { disable: true, type: { summary: "normal | medium | semibold | bold" }, defaultValue: { summary: "normal; en xs, medium" } },
    },
    ...weightControls,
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
});

export const Default = meta.story({
  args: { size: "base" },
  render: (args: Record<string, unknown>) => {
    const props = Object.fromEntries(Object.entries(args).filter(([name]) => !(name in weightControls)));
    return <Text {...props} {...({ weight: args[`weight-${args.size}`] } as object)} />;
  },
});

export const Catalog = meta.story({
  render: () => (
    <div className="flex flex-col gap-2">
      <Text weight="bold">Texto destacado</Text>
      <Text>Cuerpo por defecto</Text>
      <Text size="xs" foreground="caption">Metadatos</Text>
    </div>
  ),
});

/** Los tamaños de párrafo, cada uno con sus pesos. */
export const Paragraph = meta.story({
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      {paragraphs.map((v) => (
        <Text key={`${v.size}-${v.weight}`} as="p" {...(v as object)}>
          {v.size} · {v.weight}: el paciente asiste a control de medicina general y no presenta síntomas nuevos.
        </Text>
      ))}
    </div>
  ),
});

/** El texto de un botón: pequeño, semibold y con las letras más separadas. */
export const ButtonText = meta.story({
  render: () => (
    <Text size="sm" weight="semibold">
      Guardar cambios
    </Text>
  ),
});

/** Los colores disponibles. `inherit` toma el del contenedor: así va el texto sobre un fondo sólido. */
export const Foregrounds = meta.story({
  render: () => (
    <div className="flex flex-col gap-2">
      {FOREGROUNDS.filter((f) => f !== "inherit").map((f) => (
        <Text key={f} as="p" foreground={f}>
          {f}
        </Text>
      ))}
      <div className="rounded-md bg-brand p-4 text-on-brand">
        <Text foreground="inherit">inherit</Text>
      </div>
    </div>
  ),
});

/** El mismo texto cortado en una y en dos líneas, y sin cortar. */
export const MaxLines = meta.story({
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <Text maxLines={1}>{LONG}</Text>
      <Text maxLines={2}>{LONG}</Text>
      <Text>{LONG}</Text>
    </div>
  ),
});

// ── Pruebas en navegador: no salen en la barra lateral ni en la página ─────────
const testOnly = ["!dev", "!autodocs"];
const lineHeight = (el: Element) => parseFloat(getComputedStyle(el).lineHeight);
/** Espera dos fotogramas: lo que tardan los observadores en medir y React en pintar. */
const settle = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

const ELEMENTS = ["span", "p", "div", "label", "small", "strong", "em", "li", "dt", "dd"] as const;

/** Corta igual con cualquier etiqueta, y la etiqueta no cambia ni el tamaño ni el peso. */
export const TestElements = meta.story({
  tags: testOnly,
  parameters: { a11y: { test: "off" } }, // li, dt y dd sueltos: solo se mide el corte.
  render: () => (
    <div className="w-72">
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
      // Una etiqueta no recibe el foco: pulsarla lleva a su campo.
      if (as !== "label") await waitFor(() => expect(el).toHaveAttribute("tabindex", "0"));
      expect(el.clientHeight, as).toBe(2 * lineHeight(el));
      expect(getComputedStyle(el).fontSize, as).toBe("14px");
      expect(getComputedStyle(el).fontWeight, as).toBe("400");
    }
  },
});

/** El tooltip y el foco, solo cuando el texto se corta. Con un `title` propio no hay tooltip, y dentro de un enlace el foco es el del enlace. */
export const TestTooltip = meta.story({
  tags: testOnly,
  render: () => (
    <div className="w-72">
      <Text as="p" maxLines={1} data-testid="cortado">{LONG}</Text>
      <Text as="p" maxLines={1} data-testid="cabe">Corto</Text>
      <Text as="p" data-testid="sin-corte">{LONG}</Text>
      <Text as="p" maxLines={1} title="Propio" data-testid="propio">{LONG}</Text>
      <Text as="p" maxLines={1} data-testid="palabra">{"HC".repeat(80)}</Text>
      <Text as="p" maxLines={1} data-testid="anidado">
        Historia <Text weight="bold">{"0".repeat(80)}</Text>
      </Text>
      <a href="#paciente" className="block"><Text maxLines={1} data-testid="enlace">{LONG}</Text></a>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = () => document.querySelector<HTMLElement>("[data-side]");
    await waitFor(() => expect(canvas.getByTestId("cortado")).toHaveAttribute("tabindex", "0"));
    await settle();
    for (const id of ["cabe", "sin-corte", "propio", "enlace"]) expect(canvas.getByTestId(id), id).not.toHaveAttribute("tabindex");
    expect(canvas.getByTestId("propio")).toHaveAttribute("title", "Propio");

    // Con el teclado se abre al llegar a cada texto cortado, y al del enlace con el foco del enlace.
    for (const text of [LONG, "HC".repeat(80), `Historia ${"0".repeat(80)}`, LONG]) {
      await userEvent.tab();
      expect(box()).toHaveTextContent(text);
    }
    expect(canvas.getByRole("link")).toHaveFocus();
    await userEvent.tab();
    expect(box()).toBeNull();

    // Con el mouse, tras una espera corta.
    await userEvent.hover(canvas.getByTestId("cortado"));
    await waitFor(() => expect(box()).toHaveTextContent(LONG));
    await userEvent.unhover(canvas.getByTestId("cortado"));
    await waitFor(() => expect(box()).toBeNull());
    const cut = canvas.getByTestId("cortado");
    expect(cut.clientHeight).toBe(lineHeight(cut));
  },
});

/** El texto de botón separa más las letras que el párrafo, y mide lo mismo que en `Button`. */
export const TestLetterSpacing = meta.story({
  tags: testOnly,
  render: () => (
    <div>
      <Text as="p" size="sm" data-testid="parrafo">Guardar cambios</Text>
      <Text size="sm" weight="semibold" data-testid="boton">Guardar cambios</Text>
      <Button>Guardar cambios</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const spacing = (el: Element) => parseFloat(getComputedStyle(el).letterSpacing);
    const text = canvas.getByTestId("boton");
    expect(spacing(text)).toBeGreaterThan(spacing(canvas.getByTestId("parrafo")));
    expect(spacing(text)).toBe(spacing(canvas.getByRole("button")));
  },
});

function Changing() {
  const [wide, setWide] = useState(false);
  const [text, setText] = useState(LONG);
  const [lines, setLines] = useState(1);
  return (
    <div>
      <div className={wide ? "w-max" : "w-72"}>
        <Text maxLines={lines} data-testid="texto">{text}</Text>
      </div>
      <button type="button" onClick={() => setWide(!wide)}>Ancho</button>
      <button type="button" onClick={() => setText(`Otra ${LONG}`)}>Texto largo</button>
      <button type="button" onClick={() => setText("Corto")}>Texto corto</button>
      <button type="button" onClick={() => setLines(20)}>Más líneas</button>
    </div>
  );
}

/** El tooltip se actualiza al cambiar el ancho, el contenido y el número de líneas. */
export const TestChanges = meta.story({
  tags: testOnly,
  render: () => <Changing />,
  play: async ({ canvas }) => {
    const el = canvas.getByTestId("texto");
    const click = (name: string) => userEvent.click(canvas.getByRole("button", { name }));
    const tooltipIs = (title: string) => waitFor(async () => {
      expect(el).toHaveAttribute("tabindex", "0");
      el.blur();
      el.focus();
      expect(document.querySelector("[data-side]")).toHaveTextContent(title);
    });
    const noTooltip = () => waitFor(() => {
      expect(el).not.toHaveAttribute("tabindex");
      expect(document.querySelector("[data-side]")).toBeNull();
    });

    await tooltipIs(LONG);
    await click("Ancho");
    await noTooltip();
    await click("Ancho");
    await tooltipIs(LONG);
    await click("Texto largo");
    await tooltipIs(`Otra ${LONG}`);
    await click("Más líneas");
    await noTooltip();
    await click("Texto corto");
    await noTooltip();
  },
});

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
export const TestLabelAndRef = meta.story({
  tags: testOnly,
  render: () => <WithRef />,
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("LABEL campo"));
    await userEvent.click(canvas.getByText("Nombre"));
    expect(canvas.getByRole("textbox", { name: "Nombre" })).toHaveFocus();
  },
});
