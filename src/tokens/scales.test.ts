import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { describe, expect, it } from "vitest";
import { model, themeSource } from "./load-theme.node";
import { BORDER_WIDTHS, scaleSteps, SPACING_PX, spacingSteps, twSuffix } from "./scales";
import { resolveScale, scaleStep } from "./parse-theme";
import { COLOR_USAGE } from "./color-usage";
import { LAYOUT_USAGE } from "./layout-usage";
import { TYPE_USAGE, TYPE_VARIANT_USAGE } from "./type-usage";
import { TYPE_VARIANTS } from "./type-variants";

const STYLES = fileURLToPath(new URL("../styles/", import.meta.url));

describe("escala primitiva", () => {
  const steps = scaleSteps();
  it("tiene 188 pasos, de 1 a 1440", () => {
    expect(steps).toHaveLength(188);
    expect([steps[0], steps[1], steps[13], steps[14], steps.at(-1)]).toEqual([1, 2, 48, 56, 1440]);
  });
  it("theme.css declara cada paso, más scale-0 y scale-full, y nada más", () => {
    expect(Object.keys(model.scale).sort()).toEqual(["0", ...steps.map(String), "full"].sort());
  });
  it("el nombre es el valor en px (1 y 2 en px; el resto en rem)", () => {
    for (const px of steps) {
      const v = model.scale[String(px)];
      expect(v, `scale-${px}`).toBe(px <= 2 ? `${px}px` : `${Number((px / 16).toFixed(4))}rem`);
    }
    expect(model.scale["full"]).toBe("9999px");
  });
  it("la opacidad primitiva va de 0 a 100 en pasos de 5", () => {
    expect(Object.keys(model.alpha).map(Number)).toEqual(Array.from({ length: 21 }, (_, i) => i * 5));
  });
});

describe("las medidas semánticas referencian la escala", () => {
  const exists = (value: string) => {
    const step = scaleStep(value);
    expect(step, `${value} debe ser var(--scale-N)`).toBeDefined();
    expect(model.scale[step!], `scale-${step} no existe`).toBeDefined();
  };

  it("espaciado: solo los pasos de la lista, cada uno apuntando a su paso", () => {
    const got = model.spacing.map((s) => s.name).filter((n) => n !== "0");
    expect(got).toEqual(spacingSteps().map((s) => s.cls.replace(".", "_")));
    for (const s of model.spacing) {
      exists(s.value);
      if (s.name === "0") continue;
      const px = SPACING_PX[spacingSteps().findIndex((x) => x.cls.replace(".", "_") === s.name)];
      expect(scaleStep(s.value), s.name).toBe(String(px));
    }
  });

  it("radios", () => {
    for (const r of model.radii) exists(r.value);
    expect(scaleStep(model.radii.find((r) => r.name === "full")!.value)).toBe("full");
  });

  it("layout (salvo el fluido)", () => {
    for (const c of model.containers.filter((x) => x.value !== "100%")) exists(c.value);
  });

  it("todo token de layout tiene su uso documentado, y no hay usos huérfanos", () => {
    expect(Object.keys(LAYOUT_USAGE).sort()).toEqual(model.containers.map((c) => c.name).sort());
  });
  it("las variantes de texto apuntan a tamaños y pesos que existen", () => {
    for (const [size, list] of Object.entries(TYPE_VARIANTS)) {
      expect(model.text.map((x) => x.name), size).toContain(size);
      for (const v of list) expect(model.weights.map((w) => w.name), `${size}/${v.weight}`).toContain(v.weight);
    }
  });

  it("los usos propios de una variante apuntan a variantes que existen", () => {
    const all = Object.entries(TYPE_VARIANTS).flatMap(([size, l]) => l.map((v) => `${size}/${v.weight}`));
    for (const k of Object.keys(TYPE_VARIANT_USAGE)) expect(all, k).toContain(k);
  });

  it("todo estilo de texto tiene su uso documentado", () => {
    expect(Object.keys(TYPE_USAGE).sort()).toEqual(model.text.map((t) => t.name).sort());
  });

  it("todo token de color tiene su uso documentado, y solo los que existen", () => {
    expect(Object.keys(COLOR_USAGE).sort()).toEqual(model.tokens.map((t) => t.name).sort());
  });

  it("las clases que nombra un uso de color existen", () => {
    const classes = new Set(model.tokens.flatMap((t) => t.classes));
    for (const [token, usage] of Object.entries(COLOR_USAGE)) {
      for (const m of usage.matchAll(/\b(?:bg|text|border|ring)-[a-z0-9-]*[a-z0-9]/g)) {
        expect(classes, `${token}: ${m[0]}`).toContain(m[0]);
      }
    }
  });

  it("sombras: toda medida es 0 o un paso de la escala", () => {
    const allowed = /var\(--scale-\w+\)|calc\(var\(--scale-\w+\) \* -1\)|var\(--effect-shadow-\w+\)|,|\s|\b0\b/g;
    for (const s of model.shadows) {
      expect(s.value.replace(allowed, ""), `shadow-${s.name}`).toBe("");
      for (const m of s.value.matchAll(/var\(--scale-(\w+)\)/g)) expect(model.scale[m[1]!], `scale-${m[1]}`).toBeDefined();
    }
  });

  it("la opacidad se define con pasos de --alpha-N, sin porcentajes sueltos", () => {
    expect(themeSource).not.toMatch(/color-mix\([^)]*\s\d+%\s*,\s*transparent/);
    expect(model.opacity.find((o) => o.name === "disabled")!.value).toBe("var(--alpha-35)");
  });

  it("los anchos de borde de Tailwind coinciden con pasos de la escala", () => {
    for (const b of BORDER_WIDTHS) expect(model.scale[String(b.px)], b.cls).toBeDefined();
  });

  it("resolveScale muestra el valor real", () => {
    expect(resolveScale("0 var(--scale-4) var(--scale-8) calc(var(--scale-2) * -1)", model.scale)).toBe("0 4px 8px -2px");
  });
});

describe("el espaciado cierra la cuadrícula en Tailwind", () => {
  const build = async (candidates: string[]) => {
    const compiler = await compile(`@import "tailwindcss";\n@import "./theme.css";`, { base: STYLES, onDependency: () => {} });
    return compiler.build(candidates);
  };
  const esc = (c: string) => c.replace(/\./g, "\\.");

  it("las clases de la lista se generan en p, w, h, size y gap", async () => {
    const sufijos = ["0", ...SPACING_PX.map(twSuffix)];
    const out = await build(sufijos.flatMap((s) => [`p-${s}`, `w-${s}`, `h-${s}`, `size-${s}`, `gap-${s}`, `-mt-${s}`]));
    const missing = sufijos.filter((s) => !["p", "w", "h", "size", "gap"].every((u) => out.includes(`.${u}-${esc(s)} `)));
    expect(missing).toEqual([]);
  });

  it("las clases fuera de la lista no se generan", async () => {
    const out = await build(["p-1.5", "p-7", "w-28", "w-32", "h-100", "gap-2.5", "size-13"]);
    for (const c of [".p-1\\.5", ".p-7", ".w-28", ".w-32", ".h-100", ".gap-2\\.5", ".size-13"]) {
      expect(out, `no debería existir ${c}`).not.toContain(c + " ");
    }
  });

  // Nota: Tailwind genera p-px, w-px y h-px por su cuenta (1px); no salen del tema.

  it("el valor arbitrario sigue funcionando (vía de escape)", async () => {
    expect(await build(["p-[6px]"])).toContain(".p-\\[6px\\]");
  });

  it("rounded-full usa scale-full y no 100%", async () => {
    const out = await build(["rounded-full"]);
    expect(out).toContain("var(--radius-full)");
  });
});
