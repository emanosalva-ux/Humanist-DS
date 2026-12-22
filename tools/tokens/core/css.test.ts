import { compile } from "@tailwindcss/node";
import { expect, it } from "vitest";
import { toCss } from "./css";
import { color, fixture, ref } from "./fixture";
import { fromJson, toJson } from "./json";
import { createProject, type Project } from "./model";
import { setCssOptions } from "./operations";

const css = (p: Project) => {
  const r = toCss(p);
  if (!r.ok) throw new Error(r.error);
  return r.css;
};
const error = (p: Project) => {
  const r = toCss(p);
  return r.ok ? "" : r.error;
};

/** Declaraciones de cada bloque, sin comentarios. */
function blocks(text: string): Record<string, Record<string, string>> {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries(
    [...clean.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => [
      m[1]!.trim().replace(/\s+/g, " "),
      Object.fromEntries([...m[2]!.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((d) => [d[1], d[2]])),
    ]),
  );
}

it("un modo va en :root, y varios, en :root y en su atributo", () => {
  expect(blocks(css(fixture()))).toEqual({
    ":root": { "--paleta-gris-50": "#fafafa", "--paleta-gris-900": "#202226" },
    ':root, [data-theme="claro"]': {
      "--roles-fondo-principal": "var(--paleta-gris-50)",
      "--roles-fondo-tarjeta": "#ffffff",
    },
    '[data-theme="oscuro"]': {
      "--roles-fondo-principal": "var(--paleta-gris-900)",
      "--roles-fondo-tarjeta": "color-mix(in srgb, var(--roles-fondo-principal) 50%, transparent)",
    },
  });
});

it("escribe la opacidad de un color propio", () => {
  const p = fixture();
  p.collections[0]!.tokens[0]!.values.valor = color("#ff0000", 0.125);
  expect(css(p)).toContain("--paleta-gris-50: rgb(255 0 0 / 12.5%);");
});

it("repite en cada modo lo que depende de él desde una colección de un solo modo", () => {
  const p = fixture();
  p.collections[0]!.tokens[0]!.values.valor = ref("principal");
  p.collections[1]!.tokens[0]!.values.claro = color("#eeeeee");
  const b = blocks(css(p));
  expect(b[":root"]).toEqual({ "--paleta-gris-900": "#202226" });
  expect(b[':root, [data-theme="claro"]']!["--paleta-gris-50"]).toBe("var(--roles-fondo-principal)");
  expect(b['[data-theme="oscuro"]']!["--paleta-gris-50"]).toBe("var(--roles-fondo-principal)");
});

it("una colección sin uno de los modos usa ahí su primer modo", () => {
  const p = fixture();
  p.collections.push({
    id: "extra",
    name: "Extra",
    modes: [{ id: "o", name: "Oscuro" }, { id: "a", name: "Alto contraste" }],
    tokens: [{ id: "x", path: "x", description: "", values: { o: color("#111111"), a: color("#999999") } }],
  });
  const b = blocks(css(p));
  expect(b[':root, [data-theme="claro"]']!["--extra-x"]).toBe("#111111");
  expect(b['[data-theme="alto-contraste"]']).toMatchObject({ "--extra-x": "#999999", "--roles-fondo-tarjeta": "#ffffff" });
});

it("usa el atributo de cada colección", () => {
  const p = fixture();
  p.collections[1]!.css = { attribute: "data-marca", classes: "none" };
  expect(Object.keys(blocks(css(p)))).toContain('[data-marca="oscuro"]');
});

it.each([
  ["background", "--background-color-fondo-principal", ".bg-fondo-principal"],
  ["text", "--text-color-fondo-principal", ".text-fondo-principal"],
  ["border", "--border-color-fondo-principal", ".border-fondo-principal"],
  ["all", "--color-fondo-principal", ".fill-fondo-principal"],
] as const)("genera clases de Tailwind de tipo %s", async (classes, variable, selector) => {
  const p = fixture();
  p.collections[1]!.css = { attribute: "data-theme", classes };
  const text = css(p);
  expect(blocks(text)["@theme inline"]![variable]).toBe("var(--roles-fondo-principal)");
  const compiler = await compile(`@import "tailwindcss";\n${text}`, { base: process.cwd(), onDependency: () => {} });
  const out = compiler.build(["bg", "text", "border", "fill"].map((c) => `${c}-fondo-principal`));
  expect(out).toContain(selector);
  expect(out).toContain("var(--roles-fondo-principal)");
});

it("las clases funcionan aunque la colección se llama como un grupo de Tailwind", async () => {
  const p = fixture();
  p.collections[0]!.name = "Color";
  p.collections[0]!.css = { attribute: "data-theme", classes: "all" };
  const compiler = await compile(`@import "tailwindcss";\n${css(p)}`, { base: process.cwd(), onDependency: () => {} });
  const out = compiler.build(["bg-gris-50"]);
  expect(out).toContain(".bg-gris-50");
  // Tailwind repite la variable en su capa apuntando a sí misma; la del archivo no está en ninguna capa y gana.
  const layer = out.match(/@layer theme \{[\s\S]*?\n\}/)![0];
  expect(out.replace(layer, "")).toMatch(/:root \{[^}]*--color-gris-50:\s*#fafafa/);
});

it("explica los choques de nombres", () => {
  const p = fixture();
  p.collections[0]!.name = "a";
  p.collections[0]!.tokens[0]!.path = "b/c";
  p.collections[1]!.name = "a b";
  p.collections[1]!.tokens[0]!.path = "c";
  expect(error(p)).toContain("--a-b-c");

  const clases = fixture();
  clases.collections[0]!.tokens[0]!.path = "fondo/principal";
  for (const c of clases.collections) c.css = { attribute: "data-theme", classes: "background" };
  expect(error(clases)).toContain("bg-fondo-principal");

  const vacio = fixture();
  vacio.collections[0]!.tokens[0]!.path = "_";
  expect(error(vacio)).toContain("_");
});

it("avisa si una variable puede cambiar otra de Tailwind", () => {
  const p = fixture();
  p.collections[0]!.name = "Text";
  p.collections[0]!.tokens[0]!.path = "base";
  const r = toCss(p);
  expect(r.ok && r.warnings.join()).toContain("--text-base");
  const limpio = toCss(fixture());
  expect(limpio.ok && limpio.warnings).toEqual([]);
});

it("un nombre no puede cerrar un comentario", () => {
  const p = fixture();
  p.name = "x */ body { display: none } /*";
  p.collections[0]!.name = "P */ z";
  expect(Object.keys(blocks(css(p))).some((k) => k.includes("body"))).toBe(false);
});

it("un proyecto vacío no se puede exportar", () => expect(error(createProject("x"))).toBeTruthy());

it("las opciones se guardan con el proyecto y se comprueban", () => {
  const options = { attribute: "data-marca", classes: "text" } as const;
  const r = setCssOptions(fixture(), "roles", options);
  if (!r.ok) throw new Error(r.error);
  const opened = fromJson(toJson(r.project));
  expect(opened.ok && opened.project.collections.map((c) => c.css)).toEqual([undefined, options]);
  for (const attribute of ["", "theme", 'data-x"]', "data-", "Data-X"])
    expect(setCssOptions(fixture(), "roles", { attribute, classes: "none" }).ok, attribute).toBe(false);
  const roto = JSON.parse(toJson(r.project));
  roto.Roles.$extensions.tokens.css.classes = "todo";
  expect(fromJson(JSON.stringify(roto)).ok).toBe(false);
});
