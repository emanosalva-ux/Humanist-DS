import { describe, expect, it } from "vitest";
import { applyTokenChanges } from "./edit-theme";
import { model, themeSource } from "./load-theme.node";
import { parseTheme } from "./parse-theme";

const token = (name: string) => model.tokens.find((t) => t.name === name)!;

describe("edición de theme.css", () => {
  it("reasigna un token solo en el modo indicado y deja el resto idéntico", () => {
    const next = applyTokenChanges(themeSource, [
      { mode: "dark", name: "--background-surface", value: "var(--palette-neutral-900)" },
    ]);
    const after = parseTheme(next);
    const t = after.tokens.find((x) => x.name === "background-surface")!;
    expect(t.dark).toBe("var(--palette-neutral-900)");
    expect(t.light).toBe(token("background-surface").light);
    // Una sola línea cambia.
    const a = themeSource.split("\n");
    const b = next.split("\n");
    expect(b).toHaveLength(a.length);
    expect(b.filter((l, i) => l !== a[i])).toHaveLength(1);
  });

  it("aplica varios cambios de una vez, en claro y oscuro", () => {
    const next = applyTokenChanges(themeSource, [
      { mode: "light", name: "--foreground-heading", value: "var(--palette-neutral-950)" },
      { mode: "dark", name: "--foreground-heading", value: "var(--palette-neutral-10)" },
    ]);
    const t = parseTheme(next).tokens.find((x) => x.name === "foreground-heading")!;
    expect(t.light).toBe("var(--palette-neutral-950)");
    expect(t.dark).toBe("var(--palette-neutral-10)");
  });

  it("rechaza valores que no son un tono de la paleta", () => {
    for (const value of ["#ff0000", "var(--background-page-1)", "red", "var(--palette-nope-1)", "var(--palette-neutral-50); x: y"]) {
      expect(() => applyTokenChanges(themeSource, [{ mode: "light", name: "--background-surface", value }])).toThrow();
    }
  });

  it("rechaza tokens que no son semánticos de color o no son editables", () => {
    const ok = "var(--palette-neutral-50)";
    expect(() => applyTokenChanges(themeSource, [{ mode: "light", name: "--palette-neutral-50", value: ok }])).toThrow();
    expect(() => applyTokenChanges(themeSource, [{ mode: "light", name: "--spacing-4", value: ok }])).toThrow();
    expect(() => applyTokenChanges(themeSource, [{ mode: "light", name: "--background-inexistente", value: ok }])).toThrow();
    // color-mix: no se reescribe.
    expect(() => applyTokenChanges(themeSource, [{ mode: "light", name: "--background-overlay", value: ok }])).toThrow();
  });

  it("no aplica nada si un cambio de la lista falla", () => {
    expect(() =>
      applyTokenChanges(themeSource, [
        { mode: "light", name: "--background-surface", value: "var(--palette-neutral-40)" },
        { mode: "light", name: "--background-surface", value: "#fff" },
      ]),
    ).toThrow();
  });

  it("todo token con valor var(--palette-*) es editable en ambos modos", () => {
    for (const t of model.tokens) {
      for (const mode of ["light", "dark"] as const) {
        const raw = mode === "light" ? t.light : t.dark;
        if (!/^var\(--palette-[a-z0-9-]+\)$/.test(raw)) continue;
        expect(() => applyTokenChanges(themeSource, [{ mode, name: t.cssVar, value: raw }]), `${t.cssVar} (${mode})`).not.toThrow();
      }
    }
  });
});
