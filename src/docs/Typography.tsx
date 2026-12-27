import type { ReactNode } from "react";
import { Text, TextMono } from "../components";
import { MONO_SIZES, TYPE_VARIANTS, isLabelVariant, variantClasses } from "../tokens/type-variants";
import { model, px } from "./model";
import { Code, Table, Td } from "./ui";

/* Todo sale de theme.css (vía `model`); aquí no hay valores copiados a mano. */

type Style = (typeof model.text)[number];

const TITLES = ["h1", "h2", "h3"] as const;

const FONTS = [
  { name: "sans", label: "Manrope", use: "Toda la interfaz: títulos, textos, controles y cifras." },
  { name: "mono", label: "JetBrains Mono", use: "Solo identificadores y códigos." },
] as const;

/** Las dos familias: muestra, clase y variable. */
export function FontFamilies() {
  return (
    <div className="sb-unstyled my-6 grid gap-4 md:grid-cols-2">
      {FONTS.map((f) => (
        <div key={f.name} className="rounded-md border border-default p-6">
          <p className={`${f.name === "mono" ? "font-mono" : "font-sans"} text-h1 font-normal text-default`}>{f.label}</p>
          <p className="mt-2 text-sm text-secondary">{f.use}</p>
          <p className="mt-4 flex flex-wrap gap-2">
            <Code>font-{f.name}</Code>
            <Code>--font-{f.name}</Code>
          </p>
        </div>
      ))}
    </div>
  );
}

/** Un estilo: cómo se ve, su clase y sus medidas. `tracking` cambia el interletrado que trae el tamaño. */
function StyleRow({ sample, classes, size, tracking }: { sample: ReactNode; classes: string; size: string; tracking?: string }) {
  const style = model.text.find((x) => x.name === size)!;
  const spacing = tracking ?? style.letterSpacing;
  const percent = Math.round((parseFloat(px(spacing)) / parseFloat(px(style.size))) * 1000) / 10;
  return (
    <tr>
      <Td className="w-1/4 whitespace-nowrap">{sample}</Td>
      <Td className="w-1/3 whitespace-nowrap">
        <Code>{classes}</Code>
      </Td>
      <Td className="whitespace-nowrap text-secondary">{px(style.size)}</Td>
      <Td className="whitespace-nowrap text-secondary">{px(style.lineHeight)}</Td>
      <Td className="whitespace-nowrap text-secondary">{percent.toLocaleString("es")} %</Td>
    </tr>
  );
}

const HEAD = ["Estilo", "Clase", "Tamaño", "Interlineado", "Interletrado"];
const WIDE = model.tracking.find((t) => t.name === "wide")!.value;

/** Los títulos: una sola clase cada uno. */
export function HeadingStyles() {
  return (
    <Table head={HEAD}>
      {TITLES.map((type) => (
        <StyleRow
          key={type}
          // span: es una muestra, no un título de la página.
          sample={<span className={`text-${type} text-default`}>{type.toUpperCase()}</span>}
          classes={`text-${type}`}
          size={type}
        />
      ))}
    </Table>
  );
}

/** Los textos de párrafo o los de botones y badges: cada tamaño con sus pesos, de mayor a menor. */
export function TextStyles({ use }: { use: "paragraph" | "label" }) {
  return (
    <Table head={HEAD}>
      {Object.entries(TYPE_VARIANTS).flatMap(([size, variants]) =>
        variants.filter((v) => isLabelVariant(v) === (use === "label")).map((v) => (
          <StyleRow
            key={`${size}-${v.weight}`}
            sample={
              <Text {...({ size, weight: v.weight } as object)} foreground="default">
                Text {size} {v.weight}
              </Text>
            }
            classes={variantClasses(size, v)}
            size={size}
            tracking={isLabelVariant(v) ? WIDE : undefined}
          />
        )),
      )}
    </Table>
  );
}

/** La fuente mono: sus tamaños, siempre en peso normal. */
export function MonoStyles() {
  return (
    <Table head={HEAD}>
      {MONO_SIZES.map((size) => (
        <StyleRow
          key={size}
          sample={<TextMono size={size}>Mono {size}</TextMono>}
          classes={`text-${size} font-mono`}
          size={size}
        />
      ))}
    </Table>
  );
}
