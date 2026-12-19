import { model, px, resolve } from "./model";
import { scaleStep } from "../tokens/parse-theme";
import { LAYOUT_USAGE } from "../tokens/layout-usage";
import { Code, Table, Td } from "./ui";

/* ── Tipografía ──────────────────────────────────────────────────────────── */

export function TypeScale() {
  return (
    <Table head={["Estilo", "Muestra", "Desktop", "Mobile (< 640px)", "Clase"]}>
      {model.text.map((t) => (
        <tr key={t.name}>
          <Td className="whitespace-nowrap font-medium">{t.name}</Td>
          <Td className="max-w-md">
            <div
              className="truncate text-heading"
              style={{
                fontSize: t.size,
                lineHeight: t.lineHeight,
                letterSpacing: t.letterSpacing,
                fontWeight: t.weight?.startsWith("var(") ? 700 : (t.weight ?? 500),
              }}
            >
              Diseño con criterio
            </div>
          </Td>
          <Td className="whitespace-nowrap">
            {px(t.size)} / {px(t.lineHeight)}
            {t.letterSpacing && <div className="text-xs text-caption">tracking {t.letterSpacing}</div>}
          </Td>
          <Td className="whitespace-nowrap">
            {t.mobile ? (
              <>
                {px(t.mobile.size ?? t.size)} / {px(t.mobile.lineHeight ?? t.lineHeight)}
              </>
            ) : (
              <span className="text-caption">igual</span>
            )}
          </Td>
          <Td>
            <Code>text-{t.name}</Code>
          </Td>
        </tr>
      ))}
    </Table>
  );
}

export function WeightScale() {
  return (
    <Table head={["Peso", "Muestra", "Desktop", "Mobile (< 640px)", "Clase"]}>
      {model.weights.map((w) => (
        <tr key={w.name}>
          <Td className="font-medium">{w.name}</Td>
          <Td>
            <span className="text-lg text-heading" style={{ fontWeight: Number(w.value) }}>
              Humanist Design System
            </span>
          </Td>
          <Td>{w.value}</Td>
          <Td>{w.mobile ?? <span className="text-caption">igual</span>}</Td>
          <Td>
            <Code>font-{w.name}</Code>
          </Td>
        </tr>
      ))}
    </Table>
  );
}

export function FontFamily() {
  return (
    <Table head={["Variable", "Valor", "Clase"]}>
      {model.fonts.map((f) => (
        <tr key={f.name}>
          <Td>--font-{f.name}</Td>
          <Td>{f.value}</Td>
          <Td>
            <Code>font-{f.name}</Code>
          </Td>
        </tr>
      ))}
    </Table>
  );
}

/* ── Radios ──────────────────────────────────────────────────────────────── */

export function RadiiScale() {
  return (
    <div className="sb-unstyled my-4 flex flex-wrap gap-6">
      {model.radii.map((r) => (
        <figure key={r.name} className="m-0 w-[8rem]">
          <div className="h-20 w-[8rem] border-2 border-accent-primary bg-accent-primary" style={{ borderRadius: r.value }} />
          <figcaption className="mt-2 text-xs leading-4 text-default">
            <div className="font-bold text-heading">rounded-{r.name}</div>
            <div className="text-caption">
              {r.name === "full" ? "píldora o círculo" : px(r.value)} · scale-{scaleStep(r.value)}
            </div>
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
        <div key={mode} data-theme={mode} className="rounded-md bg-page-2 p-6">
          <p className="mb-4 text-xs font-bold text-secondary">{mode === "light" ? "Claro" : "Oscuro"}</p>
          <div className="flex flex-wrap gap-6">
            {model.shadows.map((s) => (
              <figure key={s.name} className="m-0 w-[7rem]">
                <div className="h-20 w-[7rem] rounded-md bg-raised" style={{ boxShadow: s.value }} />
                <figcaption className="mt-3 text-xs leading-4">
                  <div className="font-bold text-heading">shadow-{s.name}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ShadowDefinitions() {
  return (
    <Table head={["Clase", "Definición"]}>
      {model.shadows.map((s) => (
        <tr key={s.name}>
          <Td>
            <Code>shadow-{s.name}</Code>
          </Td>
          <Td className="font-mono text-xs">{resolve(s.value)}</Td>
        </tr>
      ))}
    </Table>
  );
}

/* ── Layout ──────────────────────────────────────────────────────────────── */

export function LayoutScale() {
  const all = model.containers.filter((c) => c.name !== "overlay-max-height");
  const groups = [
    { title: "Marco de página · contenido", items: all.filter((c) => c.name.startsWith("content-")), util: "max-w", min: false },
    { title: "Marco de página · columnas", items: all.filter((c) => c.name.startsWith("sidebar")), util: "w", min: true },
    { title: "Marco de overlays · tallas", items: all.filter((c) => c.name.startsWith("overlay-")), util: "w", min: true },
  ];
  const max = 1024;
  return (
    <div className="sb-unstyled">
      {groups.map((g) => (
        <section key={g.title} className="mt-6">
          <h3 className="mb-2 text-base font-bold text-heading">{g.title}</h3>
          <Table head={["Token", "Valor", "Escala", "Clase", "Uso"]}>
            {g.items.map((c) => {
              const fluid = c.value.endsWith("%");
              const w = fluid ? max : Number.parseFloat(px(c.value));
              return (
                <tr key={c.name}>
                  <Td className="whitespace-nowrap font-medium">--container-{c.name}</Td>
                  <Td className="whitespace-nowrap">{fluid ? "fluido (100%)" : `${px(c.value)} · scale-${scaleStep(c.value)}`}</Td>
                  <Td className="w-[10rem]">
                    <div className="h-3 rounded-xs bg-accent-primary-solid" style={{ width: `${Math.min(100, (w / max) * 100)}%` }} />
                  </Td>
                  <Td>
                    <span className="flex flex-wrap gap-1 whitespace-nowrap">
                      <Code>{g.util}-{c.name}</Code>
                      {g.min && <Code>min-w-{c.name}</Code>}
                    </span>
                  </Td>
                  <Td className="min-w-[14rem] text-xs">{LAYOUT_USAGE[c.name]}</Td>
                </tr>
              );
            })}
          </Table>
        </section>
      ))}
      <section className="mt-6">
        <h3 className="mb-2 text-base font-bold text-heading">Alto máximo de un overlay</h3>
        <Table head={["Variable", "Valor", "Clase", "Uso"]}>
          <tr>
            <Td>--overlay-max-height</Td>
            <Td>
              {px(model.raw.theme["--overlay-max-height"])} · scale-{scaleStep(model.raw.theme["--overlay-max-height"] ?? "")}
            </Td>
            <Td>
              <Code>max-h-overlay</Code>
            </Td>
            <Td className="text-xs">{LAYOUT_USAGE["overlay-max-height"]}</Td>
          </tr>
        </Table>
      </section>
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
      <path d={`M${X(0)} ${Y(0)} C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} ${X(1)} ${Y(1)}`} className="stroke-chart-primary-3" strokeWidth={2.5} fill="none" />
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
            <div className="font-bold text-heading">ease-{e.name}</div>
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
    <Table head={["Variable", "Valor", "Clase", "Muestra"]}>
      {model.opacity.map((o) => (
        <tr key={o.name}>
          <Td>--opacity-{o.name}</Td>
          <Td>
            {model.alpha[alphaStep(o.value) ?? ""] ?? o.value}
            <span className="text-xs text-caption"> · alpha-{alphaStep(o.value)}</span>
          </Td>
          <Td>
            <Code>opacity-{o.name}</Code>
          </Td>
          <Td>
            <span className="rounded-sm bg-action-base-solid px-3 py-1 text-sm font-medium text-action-on-base" style={{ opacity: o.value }}>
              Deshabilitado
            </span>
          </Td>
        </tr>
      ))}
    </Table>
  );
}
