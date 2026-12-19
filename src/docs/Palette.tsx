import { useMemo } from "react";
import { model } from "./model";
import { Code } from "./ui";

/** Cuántos tokens semánticos usan cada primitivo (en cualquiera de los dos modos). */
function usage(): Record<string, number> {
  const count: Record<string, number> = {};
  const re = /var\(--palette-([a-z]+-\d+)\)/g;
  for (const t of model.tokens) {
    const keys = new Set<string>();
    for (const raw of [t.light, t.dark]) for (const m of raw.matchAll(re)) keys.add(m[1]!);
    for (const k of keys) count[k] = (count[k] ?? 0) + 1;
  }
  return count;
}

/** Paleta primitiva leída de theme.css, agrupada por tono. Solo referencia: no se usa directo en componentes. */
export function PaletteGrid() {
  const { groups, used } = useMemo(() => {
    const groups = new Map<string, Array<{ step: number; hex: string; key: string }>>();
    for (const [key, hex] of Object.entries(model.palette)) {
      const i = key.lastIndexOf("-");
      const hue = key.slice(0, i);
      if (!groups.has(hue)) groups.set(hue, []);
      groups.get(hue)!.push({ step: Number(key.slice(i + 1)), hex, key });
    }
    for (const g of groups.values()) g.sort((a, b) => a.step - b.step);
    return { groups, used: usage() };
  }, []);

  return (
    <div className="sb-unstyled space-y-8">
      {[...groups].map(([hue, steps]) => (
        <section key={hue}>
          <h3 className="mb-2 text-base font-bold text-heading">
            {hue} <span className="text-xs font-medium text-caption">· {steps.length} tonos</span>
          </h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2">
            {steps.map((s) => (
              <div key={s.key} className="overflow-hidden rounded-sm border border-default bg-raised">
                <div className="h-12" style={{ background: s.hex }} />
                <div className="p-2">
                  <div className="text-sm font-bold text-heading">{s.step}</div>
                  <div className="text-xs text-secondary">{s.hex}</div>
                  <div className="text-xs text-caption">{used[s.key] ? `${used[s.key]} tokens` : "sin uso"}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="text-xs text-caption">
        Fuente: <Code>theme.css</Code>, sección de primitivos. "Tokens" cuenta los semánticos que referencian el tono en claro u oscuro.
      </p>
    </div>
  );
}
