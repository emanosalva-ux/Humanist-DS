import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { describe, expect, it } from "vitest";
import { model, themeSource } from "./load-theme.node";
import { scaleSteps, sizingSteps, SPACING_PX, spacingSteps, twSuffix } from "./scales";
import { resolveScale, scaleStep } from "./parse-theme";
import { COLOR_USAGE } from "./color-usage";
import { CONTENT_SIZES } from "./sizing-usage";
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
    expect(got).toEqual(spacingSteps().map((s) => s.cls));
    for (const s of model.spacing) {
      exists(s.value);
      if (s.name === "0") continue;
      const px = SPACING_PX[spacingSteps().findIndex((x) => x.cls === s.name)];
      expect(scaleStep(s.value), s.name).toBe(String(px));
    }
  });

  it("radios", () => {
    for (const r of model.radii.filter((x) => x.name !== "full")) exists(r.value);
    expect(model.radii.find((r) => r.name === "full")!.value).toBe("100%");
  });

  it("ancho y alto: de 16 a 1440 px, y el número es px ÷ 4", () => {
    for (const s of model.sizing) exists(s.value);
    expect(model.sizing.map((s) => [s.name, scaleStep(s.value)])).toEqual(sizingSteps().map((px) => [twSuffix(px), String(px)]));
  });

  it("los anchos del contenido de la página existen y tienen su uso", () => {
    expect(Object.keys(CONTENT_SIZES)).toEqual([...model.containers.map((c) => c.name), "full"]);
    expect(Object.values(CONTENT_SIZES)).not.toContain("");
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
      for (const m of usage.matchAll(/\b(?:bg|text|border|outline)-[a-z0-9-]*[a-z0-9]/g)) {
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

  it("grosores de borde", () => {
    for (const b of model.borderWidths) exists(b.value);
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
    const out = await build(["p-1.5", "p-7", "p-28", "m-208", "w-7", "h-361", "gap-2.5", "size-13"]);
    for (const c of [".p-1\\.5", ".p-7", ".p-28", ".m-208", ".w-7", ".h-361", ".gap-2\\.5", ".size-13"]) {
      expect(out, `no debería existir ${c}`).not.toContain(c + " ");
    }
  });

  // Nota: Tailwind genera p-px, w-px y h-px por su cuenta (1px); no salen del tema.

  it("el valor arbitrario sigue funcionando (vía de escape)", async () => {
    expect(await build(["p-[6px]"])).toContain(".p-\\[6px\\]");
  });

  it("rounded-full es el 100%", async () => {
    const out = await build(["rounded-full"]);
    expect(out).toMatch(/--radius-full:\s*100%/);
    expect(out).toMatch(/border-radius:\s*var\(--radius-full\)/);
  });
});
