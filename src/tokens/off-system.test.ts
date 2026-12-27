import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model, themeSource } from "./load-theme.node";
import { findOffSystem } from "./off-system";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
/** Tokens de ejemplo: añadir uno a los JSON no cambia estas pruebas. */
const named = (...names: string[]) => names.map((name) => ({ name, value: "" }));
const example = {
  ...model,
  borderWidths: named("1", "2", "4", "8"),
  durations: named("100", "150", "200", "300", "400"),
  opacity: named("disabled", "dimmed"),
  breakpoints: named("md", "lg"),
  spacing: named("1", "2", "4"),
  sizing: named("10", "96"),
};
const messages = (text: string) => findOffSystem(text, example).map((o) => o.message);

describe("clases que no son de Humanist", () => {
  it("avisa y dice cuál usar", () => {
    expect(messages('class="border-3"')).toEqual(["border-3 no existe en Humanist. Usa border-2 o border-4"]);
    expect(messages("duration-250")).toEqual(["duration-250 no existe en Humanist. Usa duration-200 o duration-300"]);
    expect(messages("border-t-12")).toEqual(["border-t-12 no existe en Humanist. Usa border-t-8"]);
    expect(messages("opacity-50")).toEqual(["opacity-50 no existe en Humanist. Usa opacity-disabled o opacity-dimmed"]);
    expect(messages("opacity-0")).toEqual(["opacity-0 no existe en Humanist. Usa invisible o hidden"]);
    expect(messages("starting:opacity-0 motion-reduce:starting:opacity-0")).toEqual([]);
    expect(messages("starting:opacity-50")).toHaveLength(1);
    expect(messages("opacity-100")).toEqual(["opacity-100 no existe en Humanist. Usa visible"]);
    expect(messages("ease-linear")[0]).toContain("Usa ease-out, ease-in");
    expect(messages("delay-250")).toEqual(["delay-250 no existe en Humanist. Usa delay-200 o delay-300"]);
    for (const c of ["leading-5", "ring-2", "ring-offset-2", "outline-3", "z-50", "md:z-10", "z-[999]"]) expect(messages(c), c).toHaveLength(1);
    expect(messages("delay-150 delay-0 outline-2 outline-0 leading-none z-0 z-auto z-overlay")).toEqual([]);
  });

  it("también con variantes", () => {
    for (const c of ["md:border-3", "hover:duration-75", "md:hover:border-3", "data-[state=open]:opacity-50", "opacity-[0.4]", "hover:opacity-[.4]", "opacity-(--mi-opacidad)", "opacity-2.5", "!border-3"]) expect(messages(`"${c}"`), c).toHaveLength(1);
  });

  it("no avisa de las que existen ni de las que quitan el valor", () => {
    expect(messages("border border-2 border-t-4 border-default divide-y duration-300 duration-0 border-0 opacity-disabled opacity-dimmed ease-bounce --border-width-3 w-208")).toEqual([]);
  });

  it("avisa de los valores a mano en toda propiedad con tokens", () => {
    expect(messages("p-[6px]")).toEqual(["p-[6px] no existe en Humanist. Usa p-1 o p-2"]);
    expect(messages("md:w-[24rem]")).toEqual(["md:w-[24rem] no existe en Humanist. Usa w-96"]);
    expect(messages("min-[900px]:p-4")).toEqual(["min-[900px]: no existe en Humanist. Usa md:, lg:"]);
    for (const c of ["-mt-[3px]", "max-w-[50%]", "w-(--ancho)", "border-[3px]", "border-t-[3px]", "rounded-[7px]", "rounded-tl-[7px]", "text-[13px]", "text-[#2F6FED]", "bg-[color:red]", "bg-(--palette-red-500)", "font-[550]", "leading-[1.3]", "tracking-[0.03em]", "shadow-[0_0_4px_red]", "duration-[250ms]", "ease-[linear]", "@[400px]:", "hover:bg-[#fff]"]) expect(messages(`"${c}"`), c).toHaveLength(1);
  });

  it("no avisa si la propiedad no tiene tokens o el corchete es una condición", () => {
    expect(messages("line-clamp-(--max-lines) grid-cols-[1fr_auto] bg-[url(/a.png)] data-[state=open]:p-4 [&_p]:mt-2 aria-[sort=ascending]:block w-1/2 w-full")).toEqual([]);
  });

  it("un token nuevo se acepta y se sugiere sin tocar el test", () => {
    const more = { ...example, opacity: [...example.opacity, { name: "50", value: "var(--alpha-50)" }, { name: "ghost", value: "var(--alpha-20)" }] };
    expect(findOffSystem("opacity-50 opacity-ghost", more)).toEqual([]);
    expect(findOffSystem("opacity-60", more)[0]!.message).toContain("opacity-50 o opacity-ghost");
  });

  it("los estilos de la documentación solo usan variables que existen", () => {
    const css = readFileSync(join(ROOT, ".storybook/docs.css"), "utf8");
    // --docs-*: medidas propias de la documentación, que no son tokens.
    const used = [...css.matchAll(/var\((--(?!docs-)[\w-]+)/g)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(20);
    expect([...new Set(used)].filter((v) => !themeSource.includes(`  ${v}:`))).toEqual([]);
  });

  it("font-semibold va siempre con tracking-wide", () => {
    const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
    const uses = files.flatMap((f) => readFileSync(join(ROOT, "src", f), "utf8").split("\n").filter((l) => /\bfont-semibold\b/.test(l)).map((l) => `${f}: ${l.trim()}`));
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.filter((l) => !l.includes("font-semibold tracking-wide"))).toEqual([]);
  });

  it("nadie las usa en este repositorio", () => {
    const files = ["src", ".storybook"].flatMap((dir) =>
      readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" })
        .filter((f) => /\.(tsx?|mdx|css)$/.test(f) && !/off-system|\.test\.ts$|src.check|theme\.css$/.test(f))
        .map((f) => join(dir, f)),
    );
    // La documentación las nombra para decir que no se usan: esas líneas llevan «no son de Humanist» o «suelto».
    const read = (f: string) => readFileSync(join(ROOT, f), "utf8").split("\n").filter((l) => !/no son de Humanist|sueltos?\b/.test(l)).join("\n");
    const found = files.flatMap((f) => findOffSystem(read(f), model).map((o) => `${f}: ${o.message}`));
    expect(files.length).toBeGreaterThan(20);
    expect(found).toEqual([]);
  });
});
