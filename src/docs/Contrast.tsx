import { useMemo } from "react";
import { contrast, resolveColor } from "../tokens/color";
import { EXEMPT, MIN, PAIRS } from "../tokens/contrast-pairs";
import type { Mode } from "../tokens/parse-theme";
import { model } from "./model";
import { Code, Table, Td } from "./ui";

const byName = new Map(model.tokens.map((t) => [t.name, t]));
const get = (name: string, mode: Mode) => {
  const t = byName.get(name);
  if (!t) throw new Error(`Token inexistente: ${name}`);
  return resolveColor(mode === "light" ? t.light : t.dark, mode, model);
};
const ratio = (p: (typeof PAIRS)[number], mode: Mode) =>
  contrast(get(p.fg, mode), get(p.bg, mode), p.over ? get(p.over, mode) : undefined);
const label = (p: (typeof PAIRS)[number]) => `${p.fg} sobre ${p.bg}${p.over ? ` (sobre ${p.over})` : ""}`;

/** Resumen del contraste verificado por los tests (src/tokens/contrast.test.ts), leído de la misma tabla. */
export function ContrastSummary() {
  const known = useMemo(
    () => PAIRS.flatMap((p) => (["light", "dark"] as const).filter((m) => p.known?.[m]).map((m) => ({ p, m, r: ratio(p, m) }))),
    [],
  );
  return (
    <div className="sb-unstyled">
      <p className="my-3 text-sm text-default">
        <strong>{PAIRS.length}</strong> pares de color se verifican en light y dark: texto ≥ {MIN.text}:1 y bordes
        funcionales y foco ≥ {MIN.ui}:1. Un test falla si un token nuevo de texto, borde o foco no está en la tabla ni
        exento.
      </p>
      <h3 className="mt-6 mb-2 text-base font-extrabold text-heading">Fallos conocidos (pendientes de decisión)</h3>
      <Table head={["Par", "Modo", "Contraste", "Mínimo"]}>
        {known.map(({ p, m, r }) => (
          <tr key={`${label(p)}-${m}`}>
            <Td>
              <Code>{label(p)}</Code>
            </Td>
            <Td>{m === "light" ? "Light" : "Dark"}</Td>
            <Td className="font-bold text-feedback-error">{r.toFixed(2)}:1</Td>
            <Td>{MIN[p.kind]}:1</Td>
          </tr>
        ))}
      </Table>
      <h3 className="mt-6 mb-2 text-base font-extrabold text-heading">Exentos</h3>
      <Table head={["Token", "Motivo"]}>
        {Object.entries(EXEMPT).map(([n, why]) => (
          <tr key={n}>
            <Td>
              <Code>{n}</Code>
            </Td>
            <Td>{why}</Td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
