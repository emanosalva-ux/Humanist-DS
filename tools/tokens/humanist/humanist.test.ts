import { expect, it } from "vitest";
import { themeSource } from "../../../src/tokens/load-theme.node";
import { parseTheme } from "../../../src/tokens/parse-theme";
import { toCss } from "../core/css";
import { fromJson, toJson } from "../core/json";
import type { Project, Token, Value } from "../core/model";
import * as op from "../core/operations";
import { importTheme, planUpdate, type Plan } from "./humanist";

// Un extracto con la misma forma que theme.css, para que los tests no dependan de sus valores.
const THEME = `/* Cabecera: --background-surface → bg-surface */
@custom-variant dark (&:where([data-theme="dark"] *));

:root {
  /* 1.1 */
  --palette-gris-50:   #FAFAFA;  /* claro */
  --palette-gris-900:  #202226;
  --palette-rojo-500:  #ff0000;
  --scale-16: 1rem;
  --alpha-20: 20%;
  --alpha-100: 100%;
}

:root,
[data-theme="light"] {
  color-scheme: light;
  --background-surface:       var(--palette-gris-50);  /* capa */
  --background-accent-azul:   var(--palette-rojo-500);
  --background-accent-rojo:   var(--palette-rojo-500);
  --foreground-heading:       var(--palette-gris-900);
  --chart-rojo-alpha:         color-mix(in srgb, var(--palette-rojo-500) var(--alpha-20), transparent);
  --effect-focus:             var(--palette-rojo-500);
}

[data-theme="dark"] {
  --background-surface:       var(--palette-gris-900);
  --background-accent-azul:   var(--palette-rojo-500);
  --background-accent-rojo:   var(--palette-rojo-500);
  --foreground-heading:       var(--palette-gris-50);
  --chart-rojo-alpha:         color-mix(in srgb, var(--palette-rojo-500) var(--alpha-20), transparent);
  --effect-focus:             var(--palette-gris-50);
}

@theme inline {
  --color-*: initial;
  --background-color-surface:      var(--background-surface);
  --background-color-accent-azul:  var(--background-accent-azul);
  --background-color-accent-rojo:  var(--background-accent-rojo);
  --text-color-heading:            var(--foreground-heading);
  --ring-color-focus:              var(--effect-focus);
  --outline-color-focus:           var(--effect-focus);
  --color-chart-rojo-alpha:        var(--chart-rojo-alpha);
  --shadow-x: 0 0 var(--scale-16) var(--effect-focus);
}
`;

const imported = (css = THEME): Project => {
  const r = importTheme(css);
  if (!r.ok) throw new Error(r.error);
  return r.project;
};
const done = (r: op.Result): Project => {
  if (!r.ok) throw new Error(r.error);
  return r.project;
};
const plan = (p: Project, css = THEME): Plan => {
  const r = planUpdate(css, p);
  if (!r.ok) throw new Error(r.errors.join("\n"));
  return r;
};
const errors = (p: Project, css = THEME): string => {
  const r = planUpdate(css, p);
  return r.ok ? "" : r.errors.join("\n");
};
const col = (p: Project, name: string) => p.collections.find((c) => c.name === name)!;
const tok = (p: Project, id: string): Token => p.collections.flatMap((c) => c.tokens).find((t) => t.id === id)!;
const mode = (p: Project, name: string, collection = "background") => col(p, collection).modes.find((m) => m.name === name)!.id;
const ref = (tokenId: string, alpha = 1): Value => ({ kind: "ref", tokenId, alpha });
/** Líneas que cambian, como [antes, después]. */
const diff = (a: string, b: string) => {
  const [x, y] = [a.split("\n"), b.split("\n")];
  return { quitadas: x.filter((l) => !y.includes(l)), nuevas: y.filter((l) => !x.includes(l)) };
};

it("importa la paleta y los tokens semánticos con sus modos y grupos", () => {
  const p = imported();
  expect(p.collections.map((c) => [c.name, c.modes.map((m) => m.name), c.tokens.map((t) => t.path)])).toEqual([
    ["palette", ["Valor"], ["gris/50", "gris/900", "rojo/500"]],
    ["background", ["Light", "Dark"], ["surface", "accent/azul", "accent/rojo"]],
    ["foreground", ["Light", "Dark"], ["heading"]],
    ["chart", ["Light", "Dark"], ["rojo-alpha"]],
    ["effect", ["Light", "Dark"], ["focus"]],
  ]);
  expect(tok(p, "--chart-rojo-alpha").values[mode(p, "Light", "chart")]).toEqual(ref("--palette-rojo-500", 0.2));
});

it("sin cambios, theme.css queda idéntico", () => {
  expect(plan(imported())).toMatchObject({ css: THEME, changes: [] });
  const guardado = fromJson(toJson(imported()));
  if (!guardado.ok) throw new Error(guardado.error);
  expect(plan(guardado.project)).toMatchObject({ css: THEME, changes: [] });
});

it("el theme.css real se importa entero y vuelve idéntico", () => {
  const p = imported(themeSource);
  const model = parseTheme(themeSource);
  expect(p.collections.flatMap((c) => c.tokens).length).toBe(Object.keys(model.palette).length + model.tokens.length);
  expect(plan(p, themeSource)).toMatchObject({ css: themeSource, changes: [] });
  expect(toCss(p).ok).toBe(true);
});

it("cambiar un valor toca solo su línea y conserva espacios y comentarios", () => {
  let p = imported();
  p = done(op.setValue(p, "--background-surface", mode(p, "Light"), ref("--palette-rojo-500", 0.2)));
  const r = plan(p);
  expect(diff(THEME, r.css)).toEqual({
    quitadas: ["  --background-surface:       var(--palette-gris-50);  /* capa */"],
    nuevas: ["  --background-surface:       color-mix(in srgb, var(--palette-rojo-500) var(--alpha-20), transparent);  /* capa */"],
  });
  expect(r.changes).toEqual([
    {
      kind: "update",
      name: "--background-surface",
      mode: "Light",
      before: "var(--palette-gris-50)",
      after: "color-mix(in srgb, var(--palette-rojo-500) var(--alpha-20), transparent)",
    },
  ]);
});

it("cambia un tono de la paleta", () => {
  let p = imported();
  p = done(op.setValue(p, "--palette-gris-50", mode(p, "Valor", "palette"), { kind: "color", hex: "#eeeeee", alpha: 1 }));
  expect(diff(THEME, plan(p).css).nuevas).toEqual(["  --palette-gris-50:   #eeeeee;  /* claro */"]);
});

it("renombrar cambia la definición, las referencias y las clases, pero no los comentarios", () => {
  let p = done(op.renameToken(imported(), "--effect-focus", "anillo"));
  p = done(op.renameToken(p, "--background-surface", "accent/capa"));
  p = done(op.renameToken(p, "--palette-gris-50", "gris/40"));
  const { css, changes } = plan(p);
  expect(css).not.toMatch(/--effect-focus|--palette-gris-50|--background-color-surface/);
  expect(css).toContain("--ring-color-anillo:              var(--effect-anillo);");
  expect(css).toContain("--outline-color-anillo:           var(--effect-anillo);");
  expect(css).toContain("--background-color-accent-capa:      var(--background-accent-capa);");
  expect(css).toContain("var(--scale-16) var(--effect-anillo);");
  expect(css).toContain("/* Cabecera: --background-surface → bg-surface */");
  expect(changes.map((c) => c.kind)).toEqual(["rename", "rename", "rename"]);
  expect(css.split("\n").length).toBe(THEME.split("\n").length);
});

it("dos tokens pueden intercambiar su nombre", () => {
  let p = done(op.renameToken(imported(), "--palette-gris-50", "gris/x"));
  p = done(op.renameToken(p, "--palette-gris-900", "gris/50"));
  p = done(op.renameToken(p, "--palette-gris-50", "gris/900"));
  const m = parseTheme(plan(p).css);
  expect(m.palette).toMatchObject({ "gris-900": "#FAFAFA", "gris-50": "#202226" });
  expect(m.tokens.find((t) => t.name === "background-surface")!.light).toBe("var(--palette-gris-900)");
});

it("un token nuevo entra en light, en dark y en su clase, junto a los de su grupo", () => {
  let p = imported();
  p = done(op.addToken(p, col(p, "palette").id, "rojo/600", "r6"));
  p = done(op.setValue(p, "r6", mode(p, "Valor", "palette"), { kind: "color", hex: "#cc0000", alpha: 1 }));
  p = done(op.addToken(p, col(p, "background").id, "accent/rojo-solid", "n1"));
  p = done(op.addToken(p, col(p, "background").id, "accent/rojo-hover", "n2"));
  for (const id of ["n1", "n2"])
    for (const m of ["Light", "Dark"]) p = done(op.setValue(p, id, mode(p, m), ref("r6")));
  const { css, changes, project } = plan(p);
  const lines = css.split(/\n/).map((l) => l.trim().replace(/\s+/g, " "));
  const after = (line: string, n = 0) => lines[lines.indexOf(line, n) + 1];
  expect(after("--palette-rojo-500: #ff0000;")).toBe("--palette-rojo-600: #cc0000;");
  expect(after("--background-accent-rojo: var(--palette-rojo-500);")).toBe("--background-accent-rojo-solid: var(--palette-rojo-600);");
  expect(after("--background-accent-rojo-solid: var(--palette-rojo-600);")).toBe("--background-accent-rojo-hover: var(--palette-rojo-600);");
  expect(after("--background-color-accent-rojo: var(--background-accent-rojo);")).toBe(
    "--background-color-accent-rojo-solid: var(--background-accent-rojo-solid);",
  );
  const t = parseTheme(css).tokens.find((x) => x.name === "background-accent-rojo-hover")!;
  expect(t).toMatchObject({ light: "var(--palette-rojo-600)", dark: "var(--palette-rojo-600)", classes: ["bg-accent-rojo-hover"] });
  expect(changes.filter((c) => c.kind === "create").length).toBe(3);
  // El proyecto queda enlazado con lo recién escrito: repetir no cambia nada.
  expect(plan(project, css)).toMatchObject({ css, changes: [] });
  // Y si no se llegó a guardar el proyecto, tampoco.
  expect(plan(p, css)).toMatchObject({ css, changes: [] });
});

it("un renombre ya aplicado no se repite aunque el proyecto no se guardara", () => {
  const p = done(op.renameToken(imported(), "--background-surface", "capa"));
  const { css } = plan(p);
  expect(plan(p, css)).toMatchObject({ css, changes: [] });
});

it("conserva los finales de línea de Windows", () => {
  const crlf = THEME.replaceAll("\n", "\r\n");
  let p = imported(crlf);
  p = done(op.addToken(p, col(p, "palette").id, "rojo/600"));
  expect(plan(p, crlf).css.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
});

it("respeta lo que cambió en theme.css después de importar, y para si choca", () => {
  const otro = THEME.replace("--palette-rojo-500:  #ff0000", "--palette-rojo-500:  #ee0000");
  let p = imported();
  p = done(op.setValue(p, "--palette-gris-900", mode(p, "Valor", "palette"), { kind: "color", hex: "#111111", alpha: 1 }));
  const { css } = plan(p, otro);
  expect(css).toContain("#ee0000");
  expect(css).toContain("#111111");
  p = done(op.setValue(p, "--palette-rojo-500", mode(p, "Valor", "palette"), { kind: "color", hex: "#aa0000", alpha: 1 }));
  expect(errors(p, otro)).toContain("--palette-rojo-500");
  expect(errors(p, THEME.replaceAll("--palette-rojo-500", "--palette-rojo-1"))).toContain("--palette-rojo-500");
});

it("eliminar un token no lo borra: lo lista", () => {
  const r = plan(done(op.removeToken(imported(), "--foreground-heading")));
  expect(r).toMatchObject({ css: THEME, changes: [], removed: ["--foreground-heading"] });
});

it("impide lo que no encaja en theme.css, y lo explica todo a la vez", () => {
  let p = imported();
  const light = mode(p, "Light");
  p = done(op.setValue(p, "--background-surface", light, { kind: "color", hex: "#123456", alpha: 1 }));
  p = done(op.setValue(p, "--background-accent-rojo", light, ref("--palette-rojo-500", 0.33)));
  p = done(op.setValue(p, "--foreground-heading", mode(p, "Light", "foreground"), ref("--effect-focus")));
  p = done(op.setValue(p, "--palette-gris-50", mode(p, "Valor", "palette"), ref("--palette-rojo-500")));
  p = done(op.addToken(p, col(p, "effect").id, "nuevo"));
  const text = errors(p);
  for (const name of ["--background-surface", "33 %", "--foreground-heading", "--palette-gris-50", "--effect-nuevo"]) expect(text).toContain(name);

  const base = imported();
  expect(errors(done(op.renameMode(base, col(base, "background").id, light && mode(base, "Dark"), "Noche")))).toContain("Dark");
  expect(errors(done(op.renameCollection(base, col(base, "background").id, "fondo")))).toContain("background");
  const extra = done(op.addCollection(base, "Marca"));
  expect(plan(extra).notes.join()).toContain("Marca");
});

it("solo los proyectos importados pueden actualizar Humanist", () => {
  expect(errors({ name: "x", collections: [] })).toContain("importado");
});

it("avisa de los pares de contraste que dejan de cumplir", () => {
  let p = imported(themeSource);
  const m = mode(p, "Light", "foreground");
  expect(plan(p, themeSource).contrast).toEqual([]);
  p = done(op.setValue(p, "--foreground-default", m, ref("--palette-neutral-100")));
  expect(plan(p, themeSource).contrast.join()).toMatch(/foreground-default.*light/);
});

it("no duplica una variable al reutilizar el nombre de un token eliminado", () => {
  let p = done(op.removeToken(imported(), "--background-accent-azul"));
  expect(errors(done(op.renameToken(p, "--background-accent-rojo", "accent/azul")))).toContain("--background-accent-azul");
  // Uno nuevo con ese nombre, en cambio, le da valor al que ya está.
  p = done(op.addToken(p, col(p, "background").id, "accent/azul", "n"));
  for (const m of ["Light", "Dark"]) p = done(op.setValue(p, "n", mode(p, m), ref("--palette-gris-50")));
  const r = plan(p);
  expect(r.css.match(/--background-accent-azul: /g)!.length).toBe(2);
  expect(r.changes.map((c) => c.kind)).toEqual(["update", "update"]);
  expect(plan(r.project, r.css).changes).toEqual([]);
});
