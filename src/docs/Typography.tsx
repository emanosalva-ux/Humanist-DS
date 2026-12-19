import { useState } from "react";
import { model, px } from "./model";
import { TYPE_USAGE } from "../tokens/type-usage";
import { TYPE_STYLES, classesOf } from "../tokens/type-styles";
import { Code } from "./ui";

/* Todo sale de theme.css (vía `model`); aquí no hay valores copiados a mano. */

type Mode = "desktop" | "mobile";
type Style = (typeof model.text)[number];

const TITLES = new Set(["h1", "h2"]);
const num = (v?: string) => (v ? parseFloat(v) : NaN);
/** `0.0155em` → `1.55%` */
const tracking = (v?: string) => (v ? `${+(num(v) * 100).toFixed(2)}%` : "0%");
const weightOf = (t: Style) => (t.weight?.startsWith("var(") ? 700 : Number(t.weight ?? 400));

function valuesFor(t: Style, mode: Mode) {
  const m = mode === "mobile" ? t.mobile : undefined;
  return { size: m?.size ?? t.size, lineHeight: m?.lineHeight ?? t.lineHeight, letterSpacing: t.letterSpacing };
}

function Segmented({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const opts: Array<[Mode, string]> = [
    ["desktop", "Desktop"],
    ["mobile", "Mobile · < 640px"],
  ];
  return (
    <div role="group" aria-label="Modo" className="sb-unstyled inline-flex rounded-md border border-default bg-surface p-1">
      {opts.map(([m, label]) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => onChange(m)}
          className={`rounded-sm px-3 py-1 text-xs font-bold ${
            mode === m ? "bg-raised text-heading shadow-xs" : "text-secondary"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Row({ t, mode }: { t: Style; mode: Mode }) {
  const v = valuesFor(t, mode);
  const titulo = TITLES.has(t.name);
  return (
    <tr>
      <td className="whitespace-nowrap px-4 py-4 align-middle">
        <Code>text-{t.name}</Code>
      </td>
      <td className="px-4 py-4 align-middle">
        <div
          className="text-heading"
          style={{
            fontSize: v.size,
            lineHeight: v.lineHeight,
            letterSpacing: v.letterSpacing,
            fontWeight: titulo ? weightOf(t) : 400,
          }}
        >
          Diseño con criterio
        </div>
      </td>
      <td className="whitespace-nowrap px-4 py-4 align-middle text-secondary">{px(v.size)}</td>
      <td className="whitespace-nowrap px-4 py-4 align-middle text-secondary">{px(v.lineHeight)}</td>
      <td className="whitespace-nowrap px-4 py-4 align-middle text-secondary">{tracking(v.letterSpacing)}</td>
      {titulo && <td className="whitespace-nowrap px-4 py-4 align-middle text-secondary">{weightOf(t)}</td>}
      <td className="px-4 py-4 align-middle text-secondary">{TYPE_USAGE[t.name]}</td>
    </tr>
  );
}

function Group({ title, note, styles, mode }: { title: string; note: string; styles: Style[]; mode: Mode }) {
  const titulo = styles.some((s) => TITLES.has(s.name));
  const head = ["Clase", "Muestra", "Tamaño", "Interlineado", "Tracking", ...(titulo ? ["Peso"] : []), "Uso"];
  return (
    <section className="sb-unstyled my-6">
      <h3 className="text-lg font-bold text-heading">{title}</h3>
      <p className="mb-3 text-sm text-secondary">{note}</p>
      <div className="overflow-x-auto rounded-md border border-default">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-surface">
            <tr>
              {head.map((h) => (
                <th key={h} className="px-4 py-2 text-xs font-bold text-secondary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-caption">
            {styles.map((t) => (
              <Row key={t.name} t={t} mode={mode} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Escala completa con muestra real y conmutador Desktop / Mobile. */
export function TypeScale() {
  const [mode, setMode] = useState<Mode>("desktop");
  const titles = model.text.filter((t) => TITLES.has(t.name));
  const sizes = model.text.filter((t) => !TITLES.has(t.name)).sort((a, b) => num(b.size) - num(a.size));
  return (
    <div>
      <Segmented mode={mode} onChange={setMode} />
      <Group
        title="Títulos"
        note="Estilos completos: una sola clase aplica tamaño, interlineado, tracking y peso."
        styles={titles}
        mode={mode}
      />
      <Group
        title="Tamaños"
        note="Tamaño, interlineado y tracking van juntos; el peso se añade aparte (font-*). La muestra usa peso regular."
        styles={sizes}
        mode={mode}
      />
    </div>
  );
}

/** Resumen de la cabecera: familia, base y rango, calculados de la escala. */
export function TypeSummary() {
  const base = model.text.find((t) => t.name === "base");
  const sizes = model.text.map((t) => num(px(t.size).replace("px", ""))).filter((n) => !Number.isNaN(n));
  const sans = model.fonts.find((f) => f.name === "sans");
  const family = sans?.value.split(",")[0]?.replace(/["']/g, "").trim() ?? "—";
  const items: Array<[string, string]> = [
    ["Familia", `${family} · variable`],
    ["Base", `${base ? px(base.size) : "—"} / ${base ? px(base.lineHeight) : "—"}`],
    ["Rango", `${Math.min(...sizes)}–${Math.max(...sizes)} px`],
    ["Estilos", `${model.text.length} tamaños · ${model.weights.length} pesos`],
  ];
  return (
    <dl className="sb-unstyled my-6 grid grid-cols-2 gap-4 rounded-md border border-default bg-surface p-5 sm:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs font-bold text-caption">{k}</dt>
          <dd className="mt-1 text-base font-bold text-heading">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Banda con los pesos: muestra, valor desktop y valor mobile. */
export function WeightBand() {
  return (
    <div className="sb-unstyled my-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
      {model.weights.map((w) => (
        <div key={w.name} className="rounded-md border border-default p-4">
          <div className="text-lg text-heading" style={{ fontWeight: Number(w.value) }}>
            Aa
          </div>
          <div className="mt-2">
            <Code>font-{w.name}</Code>
          </div>
          <div className="mt-1 text-xs text-secondary">
            {w.value}
            {w.mobile && <span className="text-caption"> · mobile {w.mobile}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

const LOREM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut tristique sodales dui vel efficitur. Curabitur posuere efficitur elit ac vulputate. Suspendisse porta vitae tellus non varius. Sed dictum commodo condimentum. Aliquam mattis scelerisque libero, ut auctor ipsum pulvinar vitae.";
const BOLD = "Donec varius suscipit lectus fringilla rhoncus. Morbi sed urna et turpis ullamcorper ornare.";
const TAIL = "Vivamus et felis nec purus sagittis rutrum non vel mauris.";

/** Párrafos largos por tamaño, con las clases reales (responden al viewport). */
export function ReadingSamples() {
  const sizes = [
    ["xs", "text-xs"],
    ["sm", "text-sm"],
    ["base", "text-base"],
    ["lg", "text-lg"],
  ] as const;
  return (
    <div className="sb-unstyled my-4 space-y-8">
      {sizes.map(([name, cls]) => (
        <div key={name} className="border-t border-caption pt-4">
          <div className="mb-2">
            <Code>{cls}</Code>
          </div>
          <p className={`${cls} mb-3 text-default`}>
            {LOREM} <strong className="font-bold text-heading">{BOLD} {TAIL}</strong>
          </p>
          <p className={`${cls} text-default`}>
            {LOREM} {BOLD} {TAIL}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Estilos de texto del diseño y la clase que los aplica. */
export function TypeStyleEquivalences() {
  return (
    <div className="sb-unstyled my-4 overflow-x-auto rounded-md border border-default">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-surface">
          <tr>
            {["Estilo", "Clases"].map((h) => (
              <th key={h} className="px-4 py-2 text-xs font-bold text-secondary">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-caption">
          {TYPE_STYLES.map((t) => (
            <tr key={t.style}>
              <td className="whitespace-nowrap px-4 py-2 text-default">{t.style}</td>
              <td className="px-4 py-2">
                <Code>{classesOf(t)}</Code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
