import { expect, it } from "vitest";
import { color, fixture, ref } from "./fixture";
import { fromJson, toJson } from "./json";
import { createProject, type Project } from "./model";

const open = (text: string): Project => {
  const r = fromJson(text);
  if (!r.ok) throw new Error(r.error);
  return r.project;
};
const error = (text: string) => {
  const r = fromJson(text);
  return r.ok ? "" : r.error;
};

/** Los ids de modo se regeneran al abrir: se comparan los valores por nombre de modo. */
const byModeName = (p: Project) => ({
  ...p,
  collections: p.collections.map((c) => ({
    ...c,
    modes: c.modes.map((m) => m.name),
    tokens: c.tokens.map((t) => ({ ...t, values: Object.fromEntries(c.modes.map((m) => [m.name, t.values[m.id]])) })),
  })),
});
const same = (p: Project) => expect(byModeName(open(toJson(p)))).toEqual(byModeName(p));

it("guardar y abrir devuelve el mismo proyecto", () => {
  same(fixture());
  expect(toJson(open(toJson(fixture())))).toBe(toJson(fixture()));
});

it("escribe el formato DTCG", () => {
  const json = JSON.parse(toJson(fixture()));
  expect(json.Paleta.gris["900"]).toMatchObject({
    $type: "color",
    $value: { colorSpace: "srgb", alpha: 1, hex: "#202226" },
  });
  expect(json.Roles.fondo.principal.$value).toBe("{Paleta.gris.50}");
  expect(json.Roles.fondo.principal.$description).toBe("Fondo de la pantalla");
  expect(json.Roles.fondo.principal.$extensions.tokens.modes).toEqual({ Oscuro: "{Paleta.gris.900}" });
});

it("conserva el orden aunque los nombres sean números", () => {
  const p = fixture();
  const [t] = p.collections[0]!.tokens;
  p.collections[0]!.tokens = ["gris/900", "50", "gris/50", "7", "gris/100"].map((path, i) => ({ ...t!, id: ["g900", "b", "g50", "d", "e"][i]!, path }));
  p.collections.push({ id: "n", name: "1", modes: [{ id: "m", name: "2" }, { id: "k", name: "1" }], tokens: [] });
  same(p);
});

it("conserva la opacidad en colores y en referencias", () => {
  const p = fixture();
  p.collections[1]!.tokens[0]!.values = { claro: ref("g50", 0.2), oscuro: color("#112233", 0.35) };
  same(p);
});

it("guarda y abre un proyecto vacío", () => same(createProject("Vacío")));

it("no se rompe con nombres especiales de JavaScript", () => {
  const p = fixture();
  p.collections[0]!.tokens[0]!.path = "__proto__/constructor";
  p.collections[1]!.modes[1]!.name = "__proto__";
  same(p);
});

it("abre un JSON DTCG sin datos propios", () => {
  const p = open(
    JSON.stringify({
      brand: {
        $type: "color",
        blue: { $value: "#0000ff" },
        red: { $value: { colorSpace: "srgb", components: [1, 0, 0], alpha: 0.5 } },
        link: { $value: "{brand.blue}" },
      },
      size: { sm: { $type: "dimension", $value: { value: 4, unit: "px" } } },
      suelto: { $type: "color", $value: "#fff" },
    }),
  );
  expect(p.name).toBe("Sin nombre");
  const brand = p.collections.find((c) => c.name === "brand")!;
  const valor = brand.modes[0]!.id;
  expect(brand.modes[0]!.name).toBe("Valor");
  expect(brand.tokens.map((t) => t.values[valor])).toEqual([
    color("#0000ff"),
    color("#ff0000", 0.5),
    ref(brand.tokens[0]!.id),
  ]);
  expect(p.collections.some((c) => c.name === "size")).toBe(false);
  expect(p.collections.flatMap((c) => c.tokens).some((t) => t.path === "suelto")).toBe(true);
});

it("explica qué falla", () => {
  expect(error("{")).toContain("JSON");
  expect(error("[]")).toBeTruthy();
  expect(error("null")).toBeTruthy();
  const color$ = (v: unknown) => JSON.stringify({ a: { b: { $type: "color", $value: v } } });
  expect(error(color$("{x.y}"))).toContain("x.y");
  expect(error(color$("{a.b}"))).toContain("circular");
  expect(error(color$("azul"))).toContain("a.b");
  expect(error(color$(null))).toContain("a.b");
  expect(error(JSON.stringify({ $extensions: { tokens: { version: 2 } } }))).toContain("versión");
});

it("no falla de forma inesperada con datos propios dañados", () => {
  const json = JSON.parse(toJson(fixture()));
  json.Roles.$extensions.tokens = { id: 3, modes: "x", order: 5 };
  delete json.Roles.fondo.principal.$extensions.tokens.modes;
  json.Roles.fondo.principal.$extensions.tokens.id = "g50";
  json.Roles.fondo.tarjeta.$extensions.tokens = null;
  const p = open(JSON.stringify(json));
  const ids = p.collections.flatMap((c) => c.tokens.map((t) => t.id));
  expect(new Set(ids).size).toBe(ids.length);
});

it("una referencia sin $type toma el del token al que apunta", () => {
  const r = fromJson(
    JSON.stringify({
      Pal: { azul: { $type: "color", $value: "#0000ff" }, alto: { $type: "dimension", $value: "4px" } },
      Rol: { accion: { $value: "{Pal.azul}" }, enlace: { $value: "{Rol.accion}" }, medida: { $value: "{Pal.alto}" } },
    }),
  );
  if (!r.ok) throw new Error(r.error);
  expect(r.project.collections[1]!.tokens.map((t) => t.path)).toEqual(["accion", "enlace"]);
  expect(r.ignored).toBe(2);
  expect(error(JSON.stringify({ a: { b: { $value: "{x.y}" } } }))).toContain("x.y");
  expect(error(JSON.stringify({ a: { b: { $value: "{a.b}" } } }))).toContain("circular");
});

it("avisa de modos y opacidades que no encajan, en vez de perderlos", () => {
  const change = (extra: object) => {
    const json = JSON.parse(toJson(fixture()));
    Object.assign(json.Roles.fondo.principal.$extensions.tokens, extra);
    return error(JSON.stringify(json));
  };
  expect(change({ modes: { Ocuro: "#111111" } })).toContain("Ocuro");
  expect(change({ alpha: { Ocuro: 0.5 } })).toContain("Ocuro");
  expect(change({ alpha: { Oscuro: 50 } })).toContain("opacidad");
  expect(change({ modes: [] })).toContain("Roles.fondo.principal");
  const json = JSON.parse(toJson(fixture()));
  json.Paleta.gris["50"].$value.alpha = 50;
  expect(error(JSON.stringify(json))).toContain("opacidad");
});
