import type { ReactNode } from "react";
import { Text } from "../components";
import { TYPE_VARIANTS, variantClasses } from "../tokens/type-variants";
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
    <div className="sb-unstyled my-6 grid gap-4 sm:grid-cols-2">
      {FONTS.map((f) => (
        <div key={f.name} className="rounded-md border border-default p-6">
          <p className={`${f.name === "mono" ? "font-mono" : "font-sans"} text-h1 font-normal text-heading`}>{f.label}</p>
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

/** `24px, 22px en móvil` */
function sizeOf(name: string) {
  const t = model.text.find((x) => x.name === name)!;
  const mobile = t.mobile?.size;
  return `${px(t.size)}${mobile && px(mobile) !== px(t.size) ? `, ${px(mobile)} en móvil` : ""}`;
}

/** Un estilo: cómo se ve, su clase y su tamaño. */
function StyleRow({ sample, classes, size }: { sample: ReactNode; classes: string; size: string }) {
  return (
    <tr>
      <Td className="whitespace-nowrap">{sample}</Td>
      <Td className="whitespace-nowrap">
        <Code>{classes}</Code>
      </Td>
      <Td className="whitespace-nowrap text-secondary">{size}</Td>
    </tr>
  );
}

/** Todos los estilos en una tabla, de mayor a menor: primero los títulos y luego los textos. */
export function TypeStyles() {
  return (
    <Table head={["Estilo", "Clase", "Tamaño"]}>
      {TITLES.map((type) => (
        <StyleRow
          key={type}
          // span: es una muestra, no un título de la página.
          sample={<span className={`text-${type} text-heading`}>{type.toUpperCase()}</span>}
          classes={`text-${type}`}
          size={sizeOf(type)}
        />
      ))}
      {Object.entries(TYPE_VARIANTS).flatMap(([size, variants]) =>
        variants.map((v) => (
          <StyleRow
            key={`${size}-${v.weight}`}
            sample={
              <Text {...({ size, weight: v.weight } as object)} foreground="heading">
                Text {size} {v.weight}
              </Text>
            }
            classes={variantClasses(size, v)}
            size={sizeOf(size)}
          />
        )),
      )}
    </Table>
  );
}
