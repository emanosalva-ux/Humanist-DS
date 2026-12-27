/**
 * Clases que Tailwind crea con cualquier valor y no son de Humanist: números (`border-3`, `opacity-50`) y valores a mano
 * (`p-[6px]`, `w-(--ancho)`, `min-[900px]:`). No se pueden quitar desde el tema, así que un test busca si alguien las usa y dice cuál poner.
 */
import { lengthToPx, type ThemeModel } from "./parse-theme";

export interface OffSystem {
  className: string;
  message: string;
}

export function findOffSystem(text: string, model: ThemeModel): OffSystem[] {
  const steps = (tokens: Array<{ name: string }>) => tokens.map((t) => Number(t.name)).sort((a, b) => a - b);
  const widths = steps(model.borderWidths);
  const durations = steps(model.durations);
  const opacities = model.opacity.map((o) => `opacity-${o.name}`);
  const layers = model.zIndex.map((z) => `z-${z.name}`).join(", ");
  const eases = model.ease.map((e) => `ease-${e.name}`);

  // El 0 siempre vale: quita el borde o la transición.
  const near = (n: number, allowed: number[], name: (n: number) => string) => {
    if (n === 0 || allowed.includes(n)) return undefined;
    const options = [allowed.filter((a) => a < n).at(-1), allowed.find((a) => a > n)].filter((a) => a !== undefined);
    return options.map(name).join(" o ");
  };
  /** Los pasos más cercanos a una medida a mano: `p-[6px]` → `p-1 o p-2`. Si no es una medida, el grupo entero. */
  const nearPx = (prefix: string, value: string, allowed: number[], unit: number) => {
    const n = (lengthToPx(value.slice(1, -1)) ?? NaN) / unit;
    if (allowed.includes(n)) return `${prefix}-${n}`;
    return (n > 0 && near(n, allowed, (a) => `${prefix}-${a}`)) || `un paso de ${prefix}-*`;
  };
  const spacing = steps(model.spacing);
  const sizing = steps(model.sizing);
  // Solo las propiedades que tienen tokens: `line-clamp-(--n)` o `grid-cols-[1fr_auto]` no tienen, y son válidas.
  const BY_HAND: Array<[RegExp, (prefix: string, value: string) => string | undefined]> = [
    [/^(?:scroll-)?[pm][xytrblse]?$|^gap(?:-[xy])?$|^space-[xy]$|^inset(?:-[xy])?$|^(?:top|right|bottom|left|start|end)$/, (p, v) => nearPx(p, v, spacing, 4)],
    [/^(?:(?:min|max)-)?[wh]$|^size$|^basis$/, (p, v) => nearPx(p, v, sizing, 4)],
    [/^rounded(?:-[a-z]{1,2})?$/, (p) => model.radii.map((r) => `${p}-${r.name}`).join(", ")],
    [/^(?:border|divide)(?:-[xytrblse])?$|^outline$/, (p) => `un grosor o un color de ${p}-*`],
    [/^shadow$/, () => model.shadows.map((s) => `shadow-${s.name}`).join(", ")],
    [/^(?:duration|delay)$/, () => durations.map((d) => `duration-${d}`).join(", ")],
    [/^ease$/, () => eases.join(", ")],
    [/^z$/, () => layers],
    [/^font$/, () => [...model.fonts, ...model.weights].map((f) => `font-${f.name}`).join(", ")],
    [/^leading$/, () => "un estilo de texto, que ya lo incluye (text-base, text-h2…)"],
    [/^tracking$/, () => `un estilo de texto, que ya lo incluye, o ${model.tracking.map((t) => `tracking-${t.name}`).join(", ")}`],
    // Una imagen de fondo no tiene token.
    [/^bg$/, (_, v) => (/^\[(?:url|image|(?:repeating-)?(?:linear|radial|conic)-gradient)\b/.test(v) ? undefined : "un color de bg-*")],
    [/^(?:text|fill|stroke|ring|from|via|to|accent|caret|decoration|placeholder)$/, (p) => (p === "text" ? "un estilo o un color de text-*" : `un color de ${p}-*`)],
  ];
  const RULES: Array<[RegExp, (m: RegExpMatchArray) => string | undefined]> = [
    [/^((?:border|divide)(?:-[xytrblse])?)-(\d+)$/, (m) => near(Number(m[2]), widths, (n) => (n === 1 ? m[1]! : `${m[1]}-${n}`))],
    [/^duration-(\d+)$/, (m) => near(Number(m[1]), durations, (n) => `duration-${n}`)],
    // Solo valen las semánticas: ni números ni valores a mano (`opacity-[0.4]`, `opacity-(--x)`). Para ocultar y mostrar hay otras clases.
    [/^opacity-(\d+(?:\.\d+)?|\[.+\]|\(.+\))$/, (m) => (opacities.includes(m[0]) ? undefined : m[1] === "0" ? "invisible o hidden" : m[1] === "100" ? "visible" : opacities.join(" o "))],
    [/^ease-linear$/, () => eases.join(", ")],
    [/^delay-(\d+)$/, (m) => near(Number(m[1]), durations, (n) => `delay-${n}`)],
    [/^leading-\d+$/, () => "un estilo de texto, que ya lo incluye (text-base, text-h2…)"],
    // El foco es outline-2 (docs/componentes.md); los demás contornos son bordes.
    [/^(?:inset-)?ring(?:-offset)?-(\d+)$/, () => "outline-2 con outline-focus para el foco, o border-*"],
    [/^z-(\d+)$/, (m) => (m[1] === "0" ? undefined : layers)],
    [/^outline-(\d+)$/, (m) => (["0", "2"].includes(m[1]!) ? undefined : "outline-2")],
  ];

  const found = new Map<string, OffSystem>();
  const add = (className: string, use: string) => found.set(className, { className, message: `${className} no existe en Humanist. Usa ${use}` });
  // Un candidato es una palabra con guiones y, delante, sus variantes: `md:hover:border-3`.
  for (const [word] of text.matchAll(/(?<![\w-])(?:[\w-]+(?:\[[^\]\s]*\])?:)*!?(?:opacity-(?:\[[^\]\s]+\]|\([^)\s]+\)|\d+\.\d+)|[a-z]+(?:-[a-z0-9]+)+)!?(?![\w-])/g)) {
    const base = word.slice(word.lastIndexOf(":") + 1).replaceAll("!", "");
    // Aparecer con un fundido empieza siempre en 0: es el único uso de `opacity-0`.
    if (/(?:^|:)starting:opacity-0$/.test(word)) continue;
    for (const [pattern, suggest] of RULES) {
      const match = base.match(pattern);
      const use = match && suggest(match);
      if (use) add(word, use);
    }
  }
  for (const [word, prefix, value] of text.matchAll(/(?<![\w-])(?:[\w@-]+(?:\[[^\]\s]*\])?:)*!?-?([a-z]+(?:-[a-z]+)*)-(\[[^\]\s]+\]|\(--[^)\s]+\))!?(?![\w-]|:)/g)) {
    const use = BY_HAND.find(([pattern]) => pattern.test(prefix!))?.[1](prefix!, value!);
    if (use) add(word, use);
  }
  // Un ancho de pantalla o de contenedor a mano: `min-[900px]:`, `@[400px]:`.
  for (const [variant, name] of text.matchAll(/(?<![\w@-])((?:@?(?:min|max)-|@)\[[^\]\s]+\]):/g)) {
    add(variant, (name!.startsWith("@") ? model.containers : model.breakpoints).map((b) => `${name!.startsWith("@") ? "@" : ""}${b.name}:`).join(", "));
  }
  return [...found.values()];
}
