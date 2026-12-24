/**
 * Los JSON de `tokens/`: que los temas no se contradigan y, mientras theme.css
 * siga escribiéndose a mano, que los dos digan lo mismo.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { differenceEuclidean, filterDeficiencyDeuter, filterDeficiencyProt, formatHex, parse, wcagContrast } from "culori";
import { describe, expect, it } from "vitest";
import { MIN, PAIRS } from "./contrast-pairs";
import { model } from "./load-theme.node";
import { TYPE_VARIANTS } from "./type-variants";

const TOKENS = fileURLToPath(new URL("../../tokens", import.meta.url));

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

/** `color.neutral.50` → `palette-neutral-50`: en CSS, `--color-*` es el prefijo con el que Tailwind crea clases. */
const cssName = (name: string) => name.replace(/^color\./, "palette.").replaceAll(".", "-");
const refs = (value: unknown) => (typeof value === "string" ? [...value.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!) : []);
const cssRef = (value: string) => `var(--${cssName(refs(value)[0] ?? "")})`;

/** Una medida de sombra. Las negativas van como valor porque una referencia no admite signo; su paso debe existir. */
function lengthCss(v: string | Dimension): string {
  if (typeof v === "string") return v === "{scale.0}" ? "0" : cssRef(v);
  const paso = Object.entries(primitive).find(([n, { $value: s }]) => {
    if (!n.startsWith("scale.")) return false;
    const { value, unit } = s as Dimension;
    return value === -v.value && unit === v.unit;
  });
  return paso ? `calc(var(--${cssName(paso[0])}) * -1)` : `sin paso: ${v.value}${v.unit}`;
}
const shadowCss = (s: Shadow) => [...[s.offsetX, s.offsetY, s.blur, s.spread].map(lengthCss), cssRef(s.color)].join(" ");

/** El valor como se escribe en theme.css. */
function toCss({ $value, $extensions }: Leaf): string {
  if (typeof $value === "object" && "fontSize" in $value) throw new Error("Un estilo de texto son varias variables: usa textCss");
  if (typeof $value === "number") return `${Math.round($value * 100)}%`;
  if (typeof $value === "string") {
    const alpha = $extensions?.alpha;
    return alpha ? `color-mix(in srgb, ${cssRef($value)} ${cssRef(alpha)}, transparent)` : cssRef($value);
  }
  if (Array.isArray($value) && typeof $value[0] === "number") return `cubic-bezier(${$value.join(", ")})`;
  if (Array.isArray($value) || "blur" in $value) return ([$value].flat() as Shadow[]).map(shadowCss).join(", ");
  return "hex" in $value ? $value.hex : `${$value.value}${$value.unit}`;
}
const asCss = (tokens: Leaves) => Object.fromEntries(Object.entries(tokens).map(([n, t]) => [cssName(n), toCss(t)]));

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
  // Los de https://www.designtokens.org/tr/2025.10/format/
  const TIPOS = ["color", "dimension", "fontFamily", "fontWeight", "duration", "cubicBezier", "number", "strokeStyle", "border", "transition", "shadow", "gradient", "typography"];

  it("solo se usan los del estándar DTCG", () => {
    const archivos = readdirSync(TOKENS, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json"));
    const malos = archivos.flatMap((file) => {
      const out: string[] = [];
      const walk = (node: Record<string, unknown>, path: string) => {
        // Única excepción: sizing.full, que es un porcentaje.
        if (typeof node.$type === "string" && !TIPOS.includes(node.$type) && path !== "sizing.full") out.push(`${file}: ${path} (${node.$type})`);
        for (const [k, v] of Object.entries(node)) if (!k.startsWith("$") && isObj(v)) walk(v, path ? `${path}.${k}` : k);
      };
      walk(JSON.parse(readFileSync(join(TOKENS, file), "utf8")), "");
      return out;
    });
    expect(archivos.length).toBeGreaterThan(0);
    expect(malos).toEqual([]);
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
    // Excepciones: sizing.full ocupa todo el ancho; las sombras y los estilos de texto se comprueban contra theme.css;
    // motion no tiene primitivos.
    const malos = Object.entries(semantic).filter(([n, { $value }]) => !/^(shadow|duration|ease|text)\./.test(n) && $value !== "100%" && !refs($value).some((r) => r in primitive));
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
  it("solo hay 1, 2, 4 y 8 px, y el nombre son los px", () => {
    const widths = Object.entries(semantic).filter(([n]) => n.startsWith("border-width."));
    expect(widths.map(([n, t]) => [n, t.$value])).toEqual(["1", "2", "4", "8"].map((px) => [`border-width.${px}`, `{scale.${px}}`]));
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

/** El color final de un token de un tema, en hex. */
const hexOf = (tokens: Leaves, name: string) => {
  const leaf = tokens[name];
  if (!leaf) throw new Error(`No existe en los JSON: ${name}`);
  return (primitive[refs(leaf.$value)[0]!]!.$value as Color).hex;
};

describe.each(themes)("contraste de los colores en JSON, tema $name", ({ name, tokens }) => {
  const id = (n: string) => n.replace("-", ".");
  // Un tema nuevo se mide con los mismos pares; `known` solo existe para light y dark.
  it.each(PAIRS.filter((p) => !p.over && !p.known?.[name as "light" | "dark"]))("$fg sobre $bg", ({ fg, bg, kind }) => {
    expect(wcagContrast(hexOf(tokens, id(fg)), hexOf(tokens, id(bg)))).toBeGreaterThanOrEqual(MIN[kind]);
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

describe("los JSON y theme.css dicen lo mismo", () => {
  const prefixed = (prefix: string, values: Record<string, string>) =>
    Object.fromEntries(Object.entries(values).map(([n, v]) => [`${prefix}-${n}`, v]));

  it("primitivos", () => {
    // Los primitivos de texto no tienen variable en theme.css: se comprueban con los estilos.
    // De la paleta, solo primary y neutral: los demás colores son nuevos (ver PENDIENTES.md).
    const conVariable = Object.entries(primitive).filter(([n]) => /^(color\.(primary|neutral)|scale|alpha)\./.test(n));
    expect(asCss(Object.fromEntries(conVariable))).toEqual({
      ...prefixed("palette", Object.fromEntries(Object.entries(model.palette).filter(([n]) => /^(primary|neutral)-/.test(n)))),
      ...prefixed("scale", model.scale),
      ...prefixed("alpha", model.alpha),
    });
  });

  it("espaciado: los mismos pasos, menos 0_5", () => {
    const spacing = Object.entries(semantic).filter(([n]) => n.startsWith("spacing."));
    const esperado = model.spacing.filter((s) => s.name !== "0_5").map((s) => [`spacing-${s.name}`, s.value]);
    expect(asCss(Object.fromEntries(spacing))).toEqual(Object.fromEntries(esperado));
  });

  it("radios", () => {
    const radius = Object.entries(semantic).filter(([n]) => n.startsWith("radius."));
    expect(asCss(Object.fromEntries(radius))).toEqual(prefixed("radius", Object.fromEntries(model.radii.map((s) => [s.name, s.value]))));
  });

  it("sombras", () => {
    const shadow = Object.entries(semantic).filter(([n]) => n.startsWith("shadow."));
    expect(asCss(Object.fromEntries(shadow))).toEqual(prefixed("shadow", Object.fromEntries(model.shadows.map((s) => [s.name, s.value]))));
  });

  // dimmed aún no está en theme.css (ver PENDIENTES.md).
  it("opacidad", () => {
    const opacity = Object.entries(semantic).filter(([n]) => n.startsWith("opacity.") && n !== "opacity.dimmed");
    expect(asCss(Object.fromEntries(opacity))).toEqual(prefixed("opacity", Object.fromEntries(model.opacity.map((s) => [s.name, s.value]))));
  });

  // in-out y bounce aún no están en theme.css (ver PENDIENTES.md). Las duraciones son las de Tailwind: no tienen variable.
  it("curvas", () => {
    const ease = Object.entries(semantic).filter(([n]) => n.startsWith("ease.") && !["ease.in-out", "ease.bounce"].includes(n));
    expect(asCss(Object.fromEntries(ease))).toEqual(prefixed("ease", Object.fromEntries(model.ease.map((s) => [s.name, s.value]))));
  });

  it("tipografía", () => {
    const vars: Record<string, string> = {};
    const crudo = (ref: unknown) => primitive[refs(ref)[0]!]!;
    const valor = (ref: string) => toCss(crudo(ref));
    // Los pesos son primitivos, pero también tienen clase (font-bold).
    for (const [name, { $value }] of Object.entries({ ...primitive, ...semantic })) {
      const v = `--${cssName(name)}`;
      if (name.startsWith("font.")) vars[v] = (crudo($value).$value as string[]).map((f) => (f.includes(" ") || f === "Manrope" ? `"${f}"` : f)).join(", ");
      if (name.startsWith("font-weight.")) vars[v] = String($value);
      if (!name.startsWith("text.")) continue;
      const t = $value as Typography;
      vars[v] = valor(t.fontSize);
      vars[`${v}--line-height`] = valor(t.lineHeight);
      // theme.css lo escribe en em; el estándar solo admite px y rem. Se compara como proporción del tamaño.
      const rem = (ref: string) => (crudo(ref).$value as Dimension).value;
      vars[`${v}--letter-spacing`] = `${Number((rem(t.letterSpacing) / rem(t.fontSize)).toFixed(4))}em`;
      // El peso por defecto de base, sm y xs aún no está en theme.css (ver PENDIENTES.md).
      if (!(name.slice("text.".length) in TYPE_VARIANTS)) vars[`${v}--font-weight`] = cssRef(t.fontWeight);
    }
    const enTheme = Object.entries(model.raw.theme).filter(([n]) => /^--(font|text)-/.test(n) && !n.includes("*"));
    expect(vars).toEqual(Object.fromEntries(enTheme));
  });

  // En theme.css tienen nombre (content-md, sidebar…); en los JSON son un número (ver PENDIENTES.md).
  it("los anchos con nombre de theme.css existen en sizing", () => {
    const medidas = new Set(Object.entries(semantic).filter(([n]) => n.startsWith("sizing.")).map(([, t]) => (t.$value === "100%" ? "100%" : toCss(t))));
    expect(model.containers.filter((c) => !medidas.has(c.value)).map((c) => c.name)).toEqual([]);
  });

  it.each(["light", "dark"] as const)("colores en %s", (mode) => {
    const tokens = asCss(load(`${THEMES}/${mode}`));
    const css = Object.fromEntries(model.tokens.map((t) => [t.name, t[mode]]));
    // chart y los colores que no son primary ni neutral cambian con la paleta nueva: solo se compara el resto.
    const nombres = (t: Record<string, string>) => Object.keys(t).filter((n) => !n.startsWith("chart-")).sort();
    const comunes = (t: Record<string, string>) => Object.fromEntries(Object.entries(t).filter(([n]) => !n.startsWith("chart-") && /palette-(primary|neutral)-/.test(css[n] ?? "") && /palette-(primary|neutral)-/.test(tokens[n] ?? "")));
    expect(nombres(tokens)).toEqual(nombres(css));
    expect(comunes(tokens)).toEqual(comunes(css));
  });
});
