import { model, px } from "./model";
import { Code, Table, Td } from "./ui";

/* ── Radios ──────────────────────────────────────────────────────────────── */

export function RadiiScale() {
  return (
    <div className="sb-unstyled my-4 flex flex-wrap gap-6">
      {model.radii.map((r) => (
        <figure key={r.name} className="m-0 w-[8rem]">
          <div className="h-20 w-[8rem] border-2 border-brand bg-secondary" style={{ borderRadius: r.value }} />
          <figcaption className="mt-2 text-xs leading-4 text-default">
            <div className="font-bold text-default">rounded-{r.name}</div>
            <div className="text-caption">{r.name === "full" ? "píldora o círculo" : px(r.value)}</div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ── Sombras ─────────────────────────────────────────────────────────────── */

export function ShadowScale() {
  return (
    <div className="sb-unstyled my-4 grid gap-4 md:grid-cols-2">
      {(["light", "dark"] as const).map((mode) => (
        <div key={mode} data-theme={mode} className="rounded-md bg-primary p-6">
          <p className="mb-4 text-xs font-bold text-secondary">{mode === "light" ? "Light" : "Dark"}</p>
          <div className="flex flex-wrap gap-6">
            {model.shadows.map((s) => (
              <figure key={s.name} className="m-0 w-[7rem]">
                <div className="h-20 w-[7rem] rounded-md bg-raised" style={{ boxShadow: s.value }} />
                <figcaption className="mt-3 text-xs leading-4">
                  <div className="font-bold text-default">shadow-{s.name}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Motion ──────────────────────────────────────────────────────────────── */

/** Extrae los 4 números de un cubic-bezier(). */
function bezier(value: string): [number, number, number, number] {
  const n = value.match(/-?[\d.]+/g)!.map(Number);
  return [n[0]!, n[1]!, n[2]!, n[3]!];
}

function Curve({ value }: { value: string }) {
  const [x1, y1, x2, y2] = bezier(value);
  const s = 120;
  const X = (v: number) => 8 + v * s;
  const Y = (v: number) => 8 + (1 - v) * s;
  return (
    <svg width={s + 16} height={s + 16} role="img" aria-label={`Curva ${value}`} className="rounded-md bg-surface">
      <path d={`M${X(0)} ${Y(0)} L${X(1)} ${Y(1)}`} className="stroke-chart-gray" strokeDasharray="3 3" fill="none" />
      <path d={`M${X(0)} ${Y(0)} C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} ${X(1)} ${Y(1)}`} className="stroke-chart-brand-3" strokeWidth={2.5} fill="none" />
    </svg>
  );
}

export function EaseScale() {
  return (
    <div className="sb-unstyled my-4 flex flex-wrap gap-8">
      {model.ease.map((e) => (
        <figure key={e.name} className="m-0">
          <Curve value={e.value} />
          <figcaption className="mt-2 text-xs leading-4">
            <div className="font-bold text-default">ease-{e.name}</div>
            <div className="font-mono text-caption">{e.value}</div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const alphaStep = (v: string) => v.match(/^var\(--alpha-(\d+)\)$/)?.[1];

export function OpacityScale() {
  return (
    <Table head={["Clase", "Valor", "Muestra"]}>
      {model.opacity.map((o) => (
        <tr key={o.name}>
          <Td>
            <Code>opacity-{o.name}</Code>
          </Td>
          <Td>{model.alpha[alphaStep(o.value) ?? ""] ?? o.value}</Td>
          <Td>
            <span className="rounded-sm bg-brand px-3 py-1 text-sm font-bold text-on-brand" style={{ opacity: o.value }}>
              Deshabilitado
            </span>
          </Td>
        </tr>
      ))}
    </Table>
  );
}
