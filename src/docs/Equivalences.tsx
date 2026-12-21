import { useMemo, useState } from "react";
import { resolveColor } from "../tokens/color";
import { model, px, resolve } from "./model";
import { CATEGORY_TITLES } from "./Colors";
import { BORDER_WIDTHS } from "../tokens/scales";
import { Code, Table, Td } from "./ui";

interface Row {
  section: string;
  cssVar: string;
  classes: string[];
  light: string;
  dark?: string;
  swatch?: { light: string; dark: string };
}

/** Paso de la escala o de la opacidad al que apunta un token (por ejemplo `scale-16`). */
const step = (raw: string) => raw.match(/var\(--((?:scale|alpha)-\w+)\)/)?.[1];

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
      section: "Typography",
      cssVar: `--text-${t.name}`,
      classes: [`text-${t.name}`],
      light: `${px(t.size)} / ${px(t.lineHeight)}${t.mobile ? ` → Mobile ${px(t.mobile.size ?? t.size)} / ${px(t.mobile.lineHeight ?? t.lineHeight)}` : ""}`,
    });
  }
  for (const w of model.weights) {
    rows.push({ section: "Typography", cssVar: `--font-weight-${w.name}`, classes: [`font-${w.name}`], light: w.mobile ? `${w.value} → Mobile ${w.mobile}` : w.value });
  }
  for (const r of model.radii) rows.push({ section: "Radius", cssVar: `--radius-${r.name}`, classes: [`rounded-${r.name}`], light: [px(r.value), step(r.value)].filter(Boolean).join(" · ") });
  for (const s of model.spacing.filter((x) => x.name !== "0"))
    rows.push({ section: "Spacing", cssVar: `--spacing-${s.name}`, classes: [`p-${s.name.replace("_", ".")}`, `w-${s.name.replace("_", ".")}`, `size-${s.name.replace("_", ".")}`], light: `${px(s.value)} · ${step(s.value) ?? ""}`.replace(/ · $/, "") });
  for (const s of model.shadows) rows.push({ section: "Shadows", cssVar: `--shadow-${s.name}`, classes: [`shadow-${s.name}`], light: resolve(s.value) });
  for (const e of model.ease) rows.push({ section: "Motion", cssVar: `--ease-${e.name}`, classes: [`ease-${e.name}`], light: e.value });
  for (const o of model.opacity) rows.push({ section: "Opacity", cssVar: `--opacity-${o.name}`, classes: [`opacity-${o.name}`], light: [model.alpha[step(o.value)?.replace("alpha-", "") ?? ""] ?? o.value, step(o.value)].filter(Boolean).join(" · ") });
  for (const c of model.containers) {
    rows.push({
      section: "Layout",
      cssVar: c.name === "overlay-max-height" ? "--overlay-max-height" : `--container-${c.name}`,
      classes: c.name === "overlay-max-height" ? ["max-h-overlay"] : [`w-${c.name}`, `max-w-${c.name}`],
      light: c.value.endsWith("%") ? "100%" : [px(c.value), step(c.value)].filter(Boolean).join(" · "),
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
      (!q || [r.cssVar, ...r.classes, r.light, r.dark ?? ""].some((x) => x.toLowerCase().includes(q))),
  );

  return (
    <div className="sb-unstyled">
      <div className="my-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por variable, clase o valor…"
          aria-label="Buscar token"
          className="w-[24rem] max-w-full rounded-sm border border-action-default bg-raised px-3 py-2 text-sm text-default placeholder:text-placeholder"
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
          {visible.length} de {rows.length} tokens
        </span>
      </div>
      <Table head={["Variable CSS", "Clase Tailwind", "Valor (light)", "Valor (dark)"]}>
        {visible.map((r) => (
          <tr key={r.cssVar}>
            <Td className="whitespace-nowrap font-medium">{r.cssVar}</Td>
            <Td>
              <span className="flex flex-wrap gap-1">
                {r.classes.length ? r.classes.map((c) => <Code key={c}>{c}</Code>) : <span className="text-caption">var(…)</span>}
              </span>
            </Td>
            <Td className="whitespace-nowrap text-xs">
              {r.swatch && <span className="mr-2 inline-block size-3 rounded-2xs border border-default align-middle" style={{ background: r.swatch.light }} />}
              {r.light}
            </Td>
            <Td className="whitespace-nowrap text-xs">
              {r.swatch && <span className="mr-2 inline-block size-3 rounded-2xs border border-default align-middle" style={{ background: r.swatch.dark }} />}
              {r.dark ?? <span className="text-caption">igual</span>}
            </Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

/** Tokens que cubre Tailwind por defecto (sección 7 de theme.css). */
export function TailwindReference() {
  const border: Array<[string, string, string]> = BORDER_WIDTHS.map((b) => [`${b.px}px`, `scale-${b.px}`, b.cls]);
  const duration: Array<[string, string, string]> = [100, 150, 200, 300, 400].map((ms) => [`${ms}ms`, "—", `duration-${ms}`]);
  const Block = ({ title, head, rows }: { title: string; head: string[]; rows: Array<[string, string, string]> }) => (
    <section className="mt-6">
      <h3 className="mb-2 text-base font-extrabold text-heading">{title}</h3>
      <Table head={head}>
        {rows.map(([v, step, c]) => (
          <tr key={c}>
            <Td>{v}</Td>
            <Td>{step}</Td>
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
      <Block title="Border" head={["Valor", "Paso de la escala", "Clase Tailwind"]} rows={border} />
      <Block title="Duration" head={["Valor", "Escala", "Clase Tailwind"]} rows={duration} />
    </div>
  );
}
