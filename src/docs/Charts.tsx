import type { ReactNode } from "react";
import { COLOR_USAGE } from "../tokens/color-usage";
import type { SemanticToken } from "../tokens/parse-theme";
import { model } from "./model";
import { Code, Table, Td } from "./ui";

const TOKENS = model.tokens.filter((t) => t.category === "chart");
/** Los pasos `chart-brand-1`, `chart-brand-2`… de la escala. */
const STEPS = TOKENS.filter((t) => /-\d+$/.test(t.name));
const SERIES = [...new Set(TOKENS.map((t) => t.group))];

/** La muestra lleva cuadros detrás: algunos colores son translúcidos. */
function Swatch({ token, className }: { token: SemanticToken; className: string }) {
  const checker = "repeating-conic-gradient(var(--border-subtle) 0% 25%, var(--background-primary) 0% 50%) 50% / 10px 10px";
  const color = `var(${token.cssVar})`;
  return (
    <span
      title={COLOR_USAGE[token.name]}
      className={`block rounded-2xs border border-subtle ${className}`}
      style={{ background: `linear-gradient(${color}, ${color}), ${checker}` }}
    />
  );
}

/** La escala de marca, paso a paso. */
export function ChartScale() {
  return (
    <ul className="sb-unstyled my-6 grid grid-cols-3 gap-2 md:grid-cols-6">
      {STEPS.map((t) => (
        <li key={t.name} className="space-y-2">
          <Swatch token={t} className="h-12 w-full" />
          <Code>{t.name}</Code>
        </li>
      ))}
    </ul>
  );
}

/** Una fila por serie: su color normal, el destacado y el translúcido, si lo tiene. */
export function ChartSeries() {
  const cell = (name: string) => {
    const token = TOKENS.find((t) => t.name === name);
    return (
      <Td>
        {token ? (
          <span className="flex items-center gap-3">
            <Swatch token={token} className="h-8 w-8 shrink-0" />
            <Code>{name}</Code>
          </span>
        ) : (
          "—"
        )}
      </Td>
    );
  };
  return (
    <Table head={["Normal", "Destacado", "Translúcido"]}>
      {SERIES.map((s) => (
        <tr key={s}>
          {cell(`chart-${s}`)}
          {cell(`chart-${s}-active`)}
          {cell(`chart-${s}-alpha`)}
        </tr>
      ))}
    </Table>
  );
}

/* ── Ejemplos: datos inventados ──────────────────────────────────────────── */

const AGES = [
  { label: "0–17", value: 18, fill: "fill-chart-brand-1" },
  { label: "18–39", value: 34, fill: "fill-chart-brand-2" },
  { label: "40–64", value: 52, fill: "fill-chart-brand-3" },
  { label: "65+", value: 41, fill: "fill-chart-brand-4" },
];

function Bars() {
  const y = (v: number) => 140 - v * 2;
  return (
    <svg viewBox="0 0 280 168" role="img" aria-label={`Pacientes por edad: ${AGES.map((a) => `${a.label}, ${a.value}`).join("; ")}`}>
      {AGES.map((a, i) => {
        const x = 23 + i * 66;
        return (
          <g key={a.label}>
            <path d={`M${x} 140 V${y(a.value) + 4} q0 -4 4 -4 h28 q4 0 4 4 V140 Z`} className={a.fill} />
            <Label x={x + 18} y={y(a.value) - 6} anchor="middle">{a.value}</Label>
            <Label x={x + 18} y={158} anchor="middle">{a.label}</Label>
          </g>
        );
      })}
      <path d="M8 140 H272" className="stroke-chart-gray" />
    </svg>
  );
}

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"];
const ATTENDED = [38, 44, 41, 52, 55, 61];
const CANCELLED = [14, 12, 17, 13, 10, 9];

function Lines() {
  const x = (i: number) => 14 + i * 36;
  const y = (v: number) => 140 - v * 2;
  const line = (data: number[]) => data.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const summary = (data: number[]) => data.map((v, i) => `${MONTHS[i]} ${v}`).join(", ");
  return (
    <svg viewBox="0 0 280 168" role="img" aria-label={`Citas por mes. Asistidas: ${summary(ATTENDED)}. Canceladas: ${summary(CANCELLED)}`}>
      <path d={`${line(ATTENDED)} L${x(5)} 140 L${x(0)} 140 Z`} className="fill-chart-green-alpha" />
      <path d="M8 140 H200" className="stroke-chart-gray" />
      <path d={line(ATTENDED)} className="stroke-chart-green-active" strokeWidth={2} fill="none" />
      <path d={line(CANCELLED)} className="stroke-chart-gray-active" strokeWidth={2} strokeDasharray="4 4" fill="none" />
      <Label x={202} y={y(ATTENDED[5]!) + 4}>Asistidas</Label>
      <Label x={202} y={y(CANCELLED[5]!) + 4}>Canceladas</Label>
      {MONTHS.map((m, i) => (
        <Label key={m} x={x(i)} y={158} anchor="middle">{m}</Label>
      ))}
    </svg>
  );
}

const Label = ({ x, y, anchor, children }: { x: number; y: number; anchor?: "middle"; children: ReactNode }) => (
  <text x={x} y={y} textAnchor={anchor} fill="currentColor" className="text-xs text-secondary">
    {children}
  </text>
);

/** Los dos casos, en light y en dark a la vez. */
export function ChartExamples() {
  return (
    <div className="sb-unstyled my-6 grid gap-4 md:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <div key={mode} data-theme={mode} className="flex flex-col gap-8 rounded-md border border-default bg-primary p-6">
          <figure className="m-0 space-y-4">
            <figcaption className="text-sm font-bold text-default">Pacientes por edad</figcaption>
            <Bars />
          </figure>
          <figure className="m-0 space-y-4">
            <figcaption className="text-sm font-bold text-default">Citas por mes</figcaption>
            <Lines />
          </figure>
        </div>
      ))}
    </div>
  );
}
