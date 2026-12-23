import { LAYOUT_USAGE } from "../tokens/layout-usage";
import { model, px } from "./model";
import { Code, Table, Td } from "./ui";

const steps = model.spacing
  .filter((s) => s.name !== "0")
  .map((s) => ({ token: s.name.replace("_", "."), value: Number.parseFloat(px(s.value)) }));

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

/** El ancho y el alto: los pasos de `--spacing-*` y las medidas con nombre, de menor a mayor. */
export function SizingScale() {
  const named = model.containers.map((c) => ({
    // El alto máximo no es un token de ancho: solo existe como la clase max-h-overlay.
    token: c.name === "overlay-max-height" ? "max-h-overlay" : c.name,
    // Un ancho en % ocupa todo el espacio disponible: va al final.
    value: c.value.endsWith("%") ? Infinity : Number.parseFloat(px(c.value)),
    usage: LAYOUT_USAGE[c.name],
  }));
  const rows = [...steps.map((s) => ({ ...s, usage: undefined })), ...named].sort((a, b) =>
    a.value === b.value ? 0 : a.value - b.value,
  );
  const max = Math.max(...rows.map((r) => r.value).filter(Number.isFinite));
  return (
    <Table head={["Token", "Valor", "", "Uso"]}>
      {rows.map((r) => (
        <tr key={r.token}>
          <Td className="whitespace-nowrap">
            <Code>{r.token}</Code>
          </Td>
          <Td className="whitespace-nowrap">{Number.isFinite(r.value) ? `${r.value} px` : "100%"}</Td>
          <Td className="w-1/3">
            <Bar value={r.value} max={max} />
          </Td>
          <Td className="text-xs">{r.usage}</Td>
        </tr>
      ))}
    </Table>
  );
}
