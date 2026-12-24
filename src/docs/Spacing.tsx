import breakpointTokens from "../../tokens/semantic/breakpoint.tokens.json";
import { descriptions } from "../tokens/descriptions";
import { CONTENT_SIZES } from "../tokens/sizing-usage";
import { model, px } from "./model";
import { Code, Table, Td } from "./ui";

const steps = model.spacing
  .filter((s) => s.name !== "0")
  .map((s) => ({ token: s.name, value: Number.parseFloat(px(s.value)) }));

/** Una medida dibujada a escala; `max` es la mayor de la tabla. */
function Bar({ value, max }: { value: number; max: number }) {
  return <div className="h-3 bg-brand" style={{ width: `${Math.min(100, (value / max) * 100)}%`, minWidth: 2 }} />;
}

/** El espacio entre y dentro de los elementos: los pasos de `--spacing-*`. */
export function SpacingScale() {
  const max = Math.max(...steps.map((s) => s.value));
  return (
    <Table head={["Token", "Valor", ""]}>
      {steps.map((s) => (
        <tr key={s.token}>
          <Td>
            <Code>{s.token}</Code>
          </Td>
          <Td className="whitespace-nowrap">{s.value} px</Td>
          <Td className="w-full">
            <Bar value={s.value} max={max} />
          </Td>
        </tr>
      ))}
    </Table>
  );
}

/** Los anchos del contenido de la página, con su uso. */
export function ContentSizes() {
  const rows = [...model.containers.map((c) => ({ token: c.name, value: px(c.value).replace("px", " px") })), { token: "full", value: "100%" }];
  return (
    <Table head={["Clase", "Valor", "Uso"]}>
      {rows.map((s) => (
        <tr key={s.token}>
          <Td className="whitespace-nowrap">
            <Code>max-w-{s.token}</Code>
          </Td>
          <Td className="whitespace-nowrap">{s.value}</Td>
          <Td className="text-xs">{CONTENT_SIZES[s.token]}</Td>
        </tr>
      ))}
    </Table>
  );
}

/** Los breakpoints, con su prefijo. */
export function Breakpoints() {
  const usage = descriptions(breakpointTokens.breakpoint);
  return (
    <Table head={["Prefijo", "Desde", "Pantalla"]}>
      {model.breakpoints.map((b) => (
        <tr key={b.name}>
          <Td>
            <Code>{b.name}:</Code>
          </Td>
          <Td className="whitespace-nowrap">{b.value.replace("px", " px")}</Td>
          <Td>{usage[b.name]}</Td>
        </tr>
      ))}
    </Table>
  );
}
