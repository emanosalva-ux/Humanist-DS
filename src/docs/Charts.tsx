import { COLOR_USAGE } from "../tokens/color-usage";
import type { SemanticToken } from "../tokens/parse-theme";
import { model } from "./model";
import { Code } from "./ui";

const TOKENS = model.tokens.filter((t) => t.category === "chart");
/** Los pasos `chart-scale-1`, `chart-scale-2`… de la escala. */
const STEPS = TOKENS.filter((t) => t.group === "scale");
const SERIES = TOKENS.filter((t) => t.group !== "scale");

function Swatch({ token, className }: { token: SemanticToken; className: string }) {
  return (
    <span
      title={COLOR_USAGE[token.name]}
      className={`block rounded-2xs border border-subtle ${className}`}
      style={{ background: `var(${token.cssVar})` }}
    />
  );
}

/** La escala, paso a paso. */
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

/** Un color por serie. */
export function ChartSeries() {
  return (
    <ul className="sb-unstyled my-6 grid grid-cols-3 gap-2 md:grid-cols-6">
      {SERIES.map((t) => (
        <li key={t.name} className="space-y-2">
          <Swatch token={t} className="h-12 w-full" />
          <Code>{t.name}</Code>
        </li>
      ))}
    </ul>
  );
}
