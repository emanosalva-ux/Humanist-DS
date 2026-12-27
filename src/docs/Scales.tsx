import motion from "../../tokens/semantic/motion.tokens.json";
import opacity from "../../tokens/semantic/opacity.tokens.json";
import shadow from "../../tokens/semantic/shadow.tokens.json";
import zIndex from "../../tokens/semantic/z-index.tokens.json";
import { descriptions } from "../tokens/descriptions";
import { model, px } from "./model";
import { Code, Table, Td } from "./ui";

/* ── Radios ──────────────────────────────────────────────────────────────── */

/** Solo una esquina de cada radio: es lo único que cambia. */
export function RadiiScale() {
  return (
    <div className="sb-unstyled my-6 grid grid-cols-3 gap-x-4 gap-y-8">
      {model.radii.map((r) => (
        <figure key={r.name} className="m-0">
          <div className="size-20 border-t-2 border-l-2 border-brand" style={{ borderTopLeftRadius: r.value }} />
          <figcaption className="mt-4 space-y-1 text-sm text-default">
            <div className="font-bold whitespace-nowrap">rounded-{r.name}</div>
            <div className="text-caption">{px(r.value)}</div>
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
        <div key={mode} data-docs-mode={mode} className="rounded-md bg-primary p-6">
          <p className="mb-4 text-xs font-bold text-secondary">{mode === "light" ? "Light" : "Dark"}</p>
          <div className="flex flex-wrap gap-6">
            {model.shadows.map((s) => (
              <figure key={s.name} className="m-0 w-28">
                <div className="h-20 w-28 rounded-md bg-raised" style={{ boxShadow: s.value }} />
                <figcaption className="mt-3 text-xs">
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

const shadowUse = descriptions(shadow.shadow);

/** Una descripción de los tokens, para ir detrás de dos puntos: empieza en minúscula y termina en punto. */
const sentence = (text = "") => `${text.charAt(0).toLowerCase()}${text.slice(1)}.`;

/** Para qué sirve cada sombra, con su clase. */
export function ShadowUsage() {
  return (
    <ul>
      {model.shadows.map((s) => (
        <li key={s.name}>
          <strong>
            <Code>shadow-{s.name}</Code>:
          </strong>{" "}
          {sentence(shadowUse[s.name])}
        </li>
      ))}
    </ul>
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
  // Alto extra por arriba para las curvas que se pasan del final (ease-bounce).
  const Y = (v: number) => 20 + (1 - v) * s;
  return (
    <svg width={s + 16} height={s + 32} role="img" aria-label={`Curva ${value}`} className="rounded-md bg-surface">
      <path d={`M${X(0)} ${Y(0)} L${X(1)} ${Y(1)}`} className="stroke-chart-gray" strokeDasharray="3 3" fill="none" />
      <path d={`M${X(0)} ${Y(0)} C${X(x1)} ${Y(y1)} ${X(x2)} ${Y(y2)} ${X(1)} ${Y(1)}`} className="stroke-chart-scale-3" strokeWidth={2.5} fill="none" />
    </svg>
  );
}

export function EaseScale() {
  return (
    <div className="sb-unstyled my-4 flex flex-wrap gap-8">
      {model.ease.map((e) => (
        <figure key={e.name} className="m-0">
          <Curve value={e.value} />
          <figcaption className="mt-2 text-xs">
            <div className="font-bold text-default">ease-{e.name}</div>
            <div className="font-mono text-caption">{e.value}</div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const durationUse = descriptions(motion.duration);

/** Las duraciones, con su clase y su uso. */
export function DurationScale() {
  return (
    <Table head={["Clase", "Valor", "Para qué"]}>
      {model.durations.map((d) => (
        <tr key={d.name}>
          <Td>
            <span className="whitespace-nowrap">
              <Code>duration-{d.name}</Code>
            </span>
          </Td>
          <Td>{d.value.replace("ms", "\u00a0ms")}</Td>
          <Td>{durationUse[d.name] ?? "Por definir, con los componentes"}</Td>
        </tr>
      ))}
    </Table>
  );
}

/** Los grosores de borde, con su clase. */
export function BorderWidthScale() {
  return (
    <Table head={["Clase", "Valor"]}>
      {model.borderWidths.map((b) => (
        <tr key={b.name}>
          <Td>
            <Code>{b.name === "1" ? "border" : `border-${b.name}`}</Code>
          </Td>
          <Td>{px(b.value).replace("px", " px")}</Td>
        </tr>
      ))}
    </Table>
  );
}

const opacityUse = descriptions(opacity.opacity);

const alphaStep = (v: string) => v.match(/^var\(--alpha-(\d+)\)$/)?.[1];

export function OpacityScale() {
  return (
    <Table head={["Clase", "Valor", "Para qué"]}>
      {model.opacity.map((o) => (
        <tr key={o.name}>
          <Td>
            <span className="whitespace-nowrap">
              <Code>opacity-{o.name}</Code>
            </span>
          </Td>
          <Td>{model.alpha[alphaStep(o.value) ?? ""] ?? o.value}</Td>
          <Td>{opacityUse[o.name]}</Td>
        </tr>
      ))}
    </Table>
  );
}

/* ── Capas ───────────────────────────────────────────────────────────────── */

const zIndexUse = descriptions(zIndex["z-index"]);

/** De arriba abajo, como se ven: la primera fila es la que queda encima. */
export function LayerScale() {
  return (
    <Table head={["Clase", "Valor", "Para qué"]}>
      {[...model.zIndex].reverse().map((z) => (
        <tr key={z.name}>
          <Td>
            <span className="whitespace-nowrap">
              <Code>z-{z.name}</Code>
            </span>
          </Td>
          <Td>{z.value}</Td>
          <Td>{zIndexUse[z.name]}</Td>
        </tr>
      ))}
    </Table>
  );
}
