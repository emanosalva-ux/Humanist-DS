import { useMemo, useState } from "react";
import figmaMap from "../tokens/figma-map.json";
import { resolveColor } from "../tokens/color";
import { model, px } from "./model";
import { CATEGORY_TITLES } from "./Colors";
import { Code, Table, Td } from "./ui";

const figmaName = (cssVar: string) => (figmaMap.tokens as Record<string, string>)[cssVar];

interface Row {
  section: string;
  cssVar: string;
  classes: string[];
  light: string;
  dark?: string;
  swatch?: { light: string; dark: string };
}

function buildRows(): Row[] {
  const rows: Row[] = [];
  for (const t of model.tokens) {
    const l = resolveColor(t.light, "light", model);
    const d = resolveColor(t.dark, "dark", model);
    rows.push({
      section: CATEGORY_TITLES[t.category],
      cssVar: t.cssVar,
      classes: t.classes,
      light: l.primitive ? `${l.label} · ${l.primitive}` : l.label,
      dark: d.primitive ? `${d.label} · ${d.primitive}` : d.label,
      swatch: { light: l.hex, dark: d.hex },
    });
  }
  for (const t of model.text) {
    rows.push({
      section: "Tipografía",
      cssVar: `--text-${t.name}`,
      classes: [`text-${t.name}`],
      light: `${px(t.size)} / ${px(t.lineHeight)}${t.mobile ? ` → Mobile ${px(t.mobile.size ?? t.size)} / ${px(t.mobile.lineHeight ?? t.lineHeight)}` : ""}`,
    });
  }
  for (const w of model.weights) {
    rows.push({ section: "Tipografía", cssVar: `--font-weight-${w.name}`, classes: [`font-${w.name}`], light: w.mobile ? `${w.value} → Mobile ${w.mobile}` : w.value });
  }
  for (const r of model.radii) rows.push({ section: "Radios", cssVar: `--radius-${r.name}`, classes: [`rounded-${r.name}`], light: px(r.value) });
  for (const s of model.shadows) rows.push({ section: "Sombras", cssVar: `--shadow-${s.name}`, classes: [`shadow-${s.name}`], light: s.value });
  for (const e of model.ease) rows.push({ section: "Motion", cssVar: `--ease-${e.name}`, classes: [`ease-${e.name}`], light: e.value });
  for (const o of model.opacity) rows.push({ section: "Motion", cssVar: `--opacity-${o.name}`, classes: [`opacity-${o.name}`], light: o.value });
  for (const c of model.containers) {
    rows.push({
      section: "Layout",
      cssVar: c.name === "dialog-max-height" ? "--dialog-max-height" : `--container-${c.name}`,
      classes: c.name === "dialog-max-height" ? ["max-h-dialog"] : [`w-${c.name}`, `max-w-${c.name}`],
      light: c.value.endsWith("%") ? "100%" : px(c.value),
    });
  }
  return rows;
}

export function EquivalenceTable() {
  const rows = useMemo(buildRows, []);
  const sections = useMemo(() => [...new Set(rows.map((r) => r.section))], [rows]);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("");

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (!section || r.section === section) &&
      (!q || [figmaName(r.cssVar) ?? "", r.cssVar, ...r.classes, r.light, r.dark ?? ""].some((x) => x.toLowerCase().includes(q))),
  );
  const mapped = rows.filter((r) => figmaName(r.cssVar)).length;

  return (
    <div className="sb-unstyled">
      <div className="my-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre de Figma, variable, clase o valor…"
          aria-label="Buscar token"
          className="w-96 max-w-full rounded-sm border border-action-default bg-raised px-3 py-2 text-sm text-default placeholder:text-placeholder"
        />
        <select
          value={section}
          onChange={(e) => setSection(e.target.value)}
          aria-label="Filtrar por sección"
          className="rounded-sm border border-action-default bg-raised px-3 py-2 text-sm text-default"
        >
          <option value="">Todas las secciones</option>
          {sections.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span className="text-xs text-caption">
          {visible.length} de {rows.length} tokens · {mapped} con nombre de Figma
        </span>
      </div>
      <Table head={["Figma", "Variable CSS", "Clase Tailwind", "Valor (claro)", "Valor (oscuro)"]}>
        {visible.map((r) => (
          <tr key={r.cssVar}>
            <Td className="whitespace-nowrap">{figmaName(r.cssVar) ?? <span className="text-caption">—</span>}</Td>
            <Td className="whitespace-nowrap font-medium">{r.cssVar}</Td>
            <Td>
              <span className="flex flex-wrap gap-1">
                {r.classes.length ? r.classes.map((c) => <Code key={c}>{c}</Code>) : <span className="text-caption">var(…)</span>}
              </span>
            </Td>
            <Td className="whitespace-nowrap text-xs">
              {r.swatch && <span className="mr-2 inline-block size-3 rounded-xs border border-default align-middle" style={{ background: r.swatch.light }} />}
              {r.light}
            </Td>
            <Td className="whitespace-nowrap text-xs">
              {r.swatch && <span className="mr-2 inline-block size-3 rounded-xs border border-default align-middle" style={{ background: r.swatch.dark }} />}
              {r.dark ?? <span className="text-caption">igual</span>}
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

/** Tokens de Figma que cubre Tailwind por defecto (sección 7 de theme.css). */
export function TailwindReference() {
  const spacing: Array<[string, string, string]> = [
    ["level-1", "4px", "p-1"], ["level-2", "8px", "p-2"], ["level-3", "12px", "p-3"], ["level-4", "16px", "p-4"],
    ["level-5", "20px", "p-5"], ["level-6", "24px", "p-6"], ["level-7", "32px", "p-8"], ["level-8", "36px", "p-9"],
    ["level-9", "40px", "p-10"], ["level-11", "48px", "p-12"], ["level-13", "64px", "p-16"], ["size-46", "312px", "w-78"],
    ["scale/25", "2px", "gap-0.5"],
  ];
  const border: Array<[string, string, string]> = [
    ["border/width/sm", "1px", "border"], ["border/width/md", "2px", "border-2"],
    ["border/width/lg", "4px", "border-4"], ["border/width/xlg", "8px", "border-8"],
  ];
  const duration: Array<[string, string, string]> = [
    ["motion/duration/level-1", "100ms", "duration-100"], ["motion/duration/level-2", "150ms", "duration-150"],
    ["motion/duration/level-3", "200ms", "duration-200"], ["motion/duration/level-4", "300ms", "duration-300"],
    ["motion/duration/level-5", "400ms", "duration-400"],
  ];
  const Block = ({ title, rows }: { title: string; rows: Array<[string, string, string]> }) => (
    <section className="mt-6">
      <h3 className="mb-2 text-md font-bold text-heading">{title}</h3>
      <Table head={["Figma", "Valor", "Clase Tailwind"]}>
        {rows.map(([f, v, c]) => (
          <tr key={f}>
            <Td>{f}</Td>
            <Td>{v}</Td>
            <Td>
              <Code>{c}</Code>
            </Td>
          </tr>
        ))}
      </Table>
    </section>
  );
  return (
    <div className="sb-unstyled">
      <Block title="Spacing y dimensiones (múltiplos de 4px: clase = px ÷ 4)" rows={spacing} />
      <Block title="Grosor de borde" rows={border} />
      <Block title="Duraciones" rows={duration} />
    </div>
  );
}
