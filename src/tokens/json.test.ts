/**
 * Los JSON de `tokens/`, la fuente de verdad: que los temas no se contradigan, que cumplan el
 * estándar y que theme.css esté al día con ellos.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { differenceEuclidean, filterDeficiencyDeuter, filterDeficiencyProt, formatHex, parse, wcagContrast } from "culori";
import { describe, expect, it } from "vitest";
import { MIN, PAIRS } from "./contrast-pairs";
import { buildTheme } from "../../tools/style-dictionary/build.mjs";
import { themeSource } from "./load-theme.node";
import { TYPE_VARIANTS } from "./type-variants";

const TOKENS = fileURLToPath(new URL("../../tokens", import.meta.url));
/** Los del estándar: https://www.designtokens.org/tr/2025.10/format/ */
const TIPOS = ["color", "dimension", "fontFamily", "fontWeight", "duration", "cubicBezier", "number", "strokeStyle", "border", "transition", "shadow", "gradient", "typography"];

interface Color {
  colorSpace: string;
  /** Luminosidad, croma y tono. Un gris puro no tiene tono: `none`. */
  components: [number, number, number | "none"];
  hex: string;
}
interface Dimension {
  value: number;
  unit: string;
}
interface Shadow {
  color: string;
  offsetX: string | Dimension;
  offsetY: string | Dimension;
  blur: string | Dimension;
  spread: string | Dimension;
}
interface Typography {
  fontFamily: string;
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  fontWeight: string;
}
interface Leaf {
  /** Un texto es siempre una referencia: `{color.neutral.50}`. */
  $value: string | number | string[] | Typography | Color | Dimension | Shadow | Shadow[] | [number, number, number, number];
  $description?: string;
  /** `alpha`: transparencia de la referencia, con un paso de la opacidad primitiva. */
  $extensions?: { group?: string | string[]; alpha?: string; paragraphSpacing?: string; listSpacing?: string; textWrap?: string };
}
type Leaves = Record<string, Leaf>;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Tokens de los archivos de una carpeta, sin sus subcarpetas, con su nombre completo: `background.surface`. */
function load(dir: string): Leaves {
  const out: Leaves = {};
  const walk = (node: Record<string, unknown>, path: string[]) => {
    if ("$value" in node) {
      out[path.join(".")] = node as unknown as Leaf;
      return;
    }
    for (const [key, child] of Object.entries(node)) if (!key.startsWith("$") && isObj(child)) walk(child, [...path, key]);
  };
  for (const file of readdirSync(join(TOKENS, dir)).filter((f) => f.endsWith(".json"))) walk(JSON.parse(readFileSync(join(TOKENS, dir, file), "utf8")), []);
  return out;
}

const refs = (value: unknown) => (typeof value === "string" ? [...value.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!) : []);

const THEMES = "semantic/themes";
const BASE = "light";
const primitive = load("primitive");
const semantic = load("semantic");
const base = load(`${THEMES}/${BASE}`);
const themes = readdirSync(join(TOKENS, THEMES)).map((name) => ({ name, tokens: load(`${THEMES}/${name}`) }));

describe("tokens en JSON", () => {
  it.each(themes)("el tema $name tiene los mismos tokens que el tema base", ({ tokens }) => {
    expect(Object.keys(tokens).sort()).toEqual(Object.keys(base).sort());
  });

  it.each(themes)("el tema $name solo usa primitivos que existen", ({ tokens }) => {
    const malos = Object.entries(tokens).filter(([, { $value, $extensions }]) => {
      const usados = [...refs($value), ...refs($extensions?.alpha)];
      return refs($value).length === 0 || usados.some((r) => !(r in primitive));
    });
    expect(malos.map(([n]) => n)).toEqual([]);
  });

  it("cada token del tema base tiene descripción y grupo; los demás temas, solo valores", () => {
    const sinDatos = Object.entries(base).filter(([, t]) => !t.$description || !t.$extensions?.group);
    expect(sinDatos.map(([n]) => n)).toEqual([]);
    for (const { name, tokens } of themes) {
      if (name === BASE) continue;
      const conTexto = Object.entries(tokens).filter(([, t]) => t.$description || t.$extensions?.group);
      expect(conTexto.map(([n]) => `${name}: ${n}`)).toEqual([]);
    }
  });
});

describe("tipos en JSON", () => {
  it("solo se usan los del estándar DTCG", () => {
    const archivos = readdirSync(TOKENS, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json"));
    const malos = archivos.flatMap((file) => {
      const out: string[] = [];
      const walk = (node: Record<string, unknown>, path: string) => {
        if (typeof node.$type === "string" && !TIPOS.includes(node.$type)) out.push(`${file}: ${path} (${node.$type})`);
        for (const [k, v] of Object.entries(node)) if (!k.startsWith("$") && isObj(v)) walk(v, path ? `${path}.${k}` : k);
      };
      walk(JSON.parse(readFileSync(join(TOKENS, file), "utf8")), "");
      return out;
    });
    expect(archivos.length).toBeGreaterThan(0);
    expect(malos).toEqual([]);
  });
});

describe("docs/tokens.md", () => {
  const doc = readFileSync(join(TOKENS, "../docs/tokens.md"), "utf8").replaceAll("\r\n", "\n");

  it("describe los tipos del estándar y dice bien cuáles se usan", () => {
    const section = doc.slice(doc.indexOf("## Tipos"), doc.indexOf("### Proporciones"));
    const rows = [...section.matchAll(/^\| `(\w+)` \|.*\| ([^|]+) \|$/gm)].map((m) => [m[1]!, !m[2]!.startsWith("No se usa")] as const);
    const json = readdirSync(TOKENS, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json")).map((f) => readFileSync(join(TOKENS, f), "utf8")).join("\n");
    const usados = new Set([...json.matchAll(/"\$type": "(\w+)"/g)].map((m) => m[1]!));
    expect(Object.fromEntries(rows)).toEqual(Object.fromEntries(TIPOS.map((t) => [t, usados.has(t)])));
  });

  it("los enlaces de docs/ llevan a archivos que existen", () => {
    const dir = join(TOKENS, "../docs");
    for (const file of readdirSync(dir)) {
      for (const [, href] of readFileSync(join(dir, file), "utf8").matchAll(/\]\((?!https?:|#)([^)#]+)/g)) expect(existsSync(join(dir, href!)), `${file} → ${href}`).toBe(true);
    }
  });
});

describe("unidades en JSON", () => {
  it("las medidas usan px o rem, como pide el estándar", () => {
    const malas = Object.entries({ ...primitive, ...semantic }).filter(([, { $value: v }]) => isObj(v) && "unit" in v && !["px", "rem", "ms"].includes(v.unit as string));
    expect(malas.map(([n]) => n)).toEqual([]);
  });
});

describe("medidas en JSON", () => {
  it("solo usan primitivos que existen", () => {
    // Excepciones: sizing.full y radius.full son una proporción, 1 (el 100 %); las sombras y los estilos de texto se comprueban contra theme.css;
    // motion, breakpoint y z-index no tienen primitivos.
    const malos = Object.entries(semantic).filter(([n, { $value }]) => !/^(shadow|duration|ease|breakpoint|text|z-index)\./.test(n) && $value !== 1 && !refs($value).some((r) => r in primitive));
    expect(malos.map(([n]) => n)).toEqual([]);
  });

  describe.each(Object.entries(semantic).filter(([n]) => n.startsWith("text.")))("%s", (name, { $value, $extensions }) => {
    const { fontFamily, fontWeight } = $value as Typography;
    const existe = (ref: unknown, tokens: Leaves) => refs(ref)[0]! in tokens;

    it("tiene fuente, peso y ajuste de línea", () => {
      expect(existe(fontFamily, semantic)).toBe(true);
      expect(existe(fontWeight, primitive)).toBe(true);
      expect($extensions?.textWrap).toBe($extensions?.group === "heading" ? "balance" : "pretty");
    });

    const variantes = TYPE_VARIANTS[name.slice("text.".length)];
    it.runIf(variantes)("su peso por defecto está permitido, y separa párrafos y listas con la escala", () => {
      expect(variantes!.map((v) => `{font-weight.${v.weight}}`)).toContain(fontWeight);
      expect(existe($extensions?.paragraphSpacing, primitive)).toBe(true);
      expect(existe($extensions?.listSpacing, primitive)).toBe(true);
    });
  });

  // radius, shadow y duration se documentan al construir los componentes (ver PENDIENTES.md).
  it("tienen descripción, salvo radius, shadow y duration; spacing y sizing, también grupo", () => {
    const sinDatos = Object.entries(semantic).filter(
      ([n, t]) => (!/^(radius|shadow|duration)\./.test(n) && !t.$description) || (/^(spacing|sizing)\./.test(n) && !t.$extensions?.group),
    );
    expect(sinDatos.map(([n]) => n)).toEqual([]);
  });
});

describe("grosor de borde en JSON", () => {
  it("el nombre de cada grosor son sus px", () => {
    const widths = Object.entries(semantic).filter(([n]) => n.startsWith("border-width."));
    expect(widths.length).toBeGreaterThan(0);
    for (const [n, t] of widths) expect(t.$value, n).toBe(`{scale.${n.split(".")[1]}}`);
  });
});

describe("capas en JSON", () => {
  it("van en este orden, de abajo arriba", () => {
    const z = Object.entries(semantic).filter(([n]) => n.startsWith("z-index.")).sort((a, b) => Number(a[1].$value) - Number(b[1].$value));
    expect(z.map(([n]) => n.split(".")[1])).toEqual(["sticky", "overlay", "popover", "toast", "tooltip"]);
    expect(new Set(z.map(([, t]) => t.$value)).size).toBe(z.length);
  });
});

describe("colores primitivos", () => {
  it("`hex` y `components` son el mismo color", () => {
    const distintos = Object.entries(primitive).filter(([name, { $value }]) => {
      if (!name.startsWith("color.")) return false;
      const { colorSpace, components, hex } = $value as Color;
      const [l, c, h] = components;
      return colorSpace !== "oklch" || formatHex({ mode: "oklch", l, c, h: h === "none" ? undefined : h }) !== hex;
    });
    expect(distintos.map(([n]) => n)).toEqual([]);
  });
});

/** El color final de un token de un tema, en hex. Si es translúcido, compuesto sobre `bg`. */
const hexOf = (tokens: Leaves, name: string, bg?: string): string => {
  const leaf = tokens[name];
  if (!leaf) throw new Error(`No existe en los JSON: ${name}`);
  const hex = (primitive[refs(leaf.$value)[0]!]!.$value as Color).hex;
  const alpha = leaf.$extensions?.alpha;
  if (!alpha || !bg) return hex;
  const a = Number(primitive[refs(alpha)[0]!]!.$value);
  const channel = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map((i) => Math.round(channel(hex, i) * a + channel(bg, i) * (1 - a)).toString(16).padStart(2, "0")).join("");
};

describe.each(themes)("contraste de los colores en JSON, tema $name", ({ name, tokens }) => {
  const id = (n: string) => n.replace("-", ".");
  // Un tema nuevo se mide con los mismos pares.
  it.each(PAIRS.filter((p) => !p.over))("$fg sobre $bg", ({ fg, bg, kind }) => {
    const base = hexOf(tokens, id(bg));
    expect(wcagContrast(hexOf(tokens, id(fg), base), base)).toBeGreaterThanOrEqual(MIN[kind]);
  });

  const series = Object.keys(tokens).filter((n) => /^chart\.(?!scale-)/.test(n));
  it.each(series)("%s llega a 3:1 sobre la página y surface", (serie) => {
    for (const bg of ["background.primary", "background.surface"]) expect(wcagContrast(hexOf(tokens, serie), hexOf(tokens, bg))).toBeGreaterThanOrEqual(3);
  });

  it("las series se distinguen entre sí, también con daltonismo rojo-verde", () => {
    const d = differenceEuclidean("oklab");
    const vistas = [filterDeficiencyProt(1), filterDeficiencyDeuter(1)];
    const malas = series.flatMap((a, i) => series.slice(i + 1).filter((b) => {
      const [x, y] = [parse(hexOf(tokens, a))!, parse(hexOf(tokens, b))!];
      return d(x, y) < 0.15 || vistas.some((v) => d(v(x)!, v(y)!) < 0.08);
    }).map((b) => `${a} y ${b}`));
    expect(malas).toEqual([]);
  });
});

describe("theme.css", () => {
  // Si falla: cambiaste un JSON sin generar, o editaste theme.css a mano. Corre `npm run build:tokens`.
  it("está al día con los JSON", async () => {
    expect(themeSource.replaceAll("\r\n", "\n")).toBe(await buildTheme());
  });
});
