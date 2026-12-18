import { useMemo } from "react";
import { dimensionSizes } from "../tokens/scales";
import { Code, Table, Td } from "./ui";

/** Escala de Tailwind (px ÷ 4) con las medidas que usa el sistema. */
export function Scale() {
  const steps = useMemo(dimensionSizes, []);
  const max = Math.max(...steps.map((s) => s.px));
  return (
    <Table head={["Valor", "Clase", ""]}>
      {steps.map((s) => (
        <tr key={s.px}>
          <Td className="whitespace-nowrap">{s.px} px</Td>
          <Td className="whitespace-nowrap">
            <Code>{`p-${s.cls}`}</Code> <Code>{`w-${s.cls}`}</Code>
          </Td>
          <Td className="w-full">
            <div className="h-3 rounded-xs bg-accent-primary-solid" style={{ width: `${(s.px / max) * 100}%`, minWidth: 2 }} />
          </Td>
        </tr>
      ))}
    </Table>
  );
}
