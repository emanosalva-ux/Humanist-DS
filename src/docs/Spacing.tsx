import { useMemo } from "react";
import { dimensionSizes, spaceLevels, type Step } from "../tokens/scales";
import { Code, Table, Td } from "./ui";

function StepTable({ steps, prefix, bars }: { steps: Step[]; prefix: string; bars?: boolean }) {
  const max = Math.max(...steps.map((s) => s.px));
  return (
    <Table head={["Figma", "Valor", "Clase", ...(bars ? [""] : [])]}>
      {steps.map((s) => (
        <tr key={s.figma}>
          <Td className="whitespace-nowrap">{s.figma}</Td>
          <Td className="whitespace-nowrap">{s.px} px</Td>
          <Td className="whitespace-nowrap">
            <Code>{`${prefix}-${s.cls}`}</Code>
          </Td>
          {bars && (
            <Td className="w-full">
              <div className="h-3 rounded-xs bg-accent-primary-solid" style={{ width: `${(s.px / max) * 100}%`, minWidth: 2 }} />
            </Td>
          )}
        </tr>
      ))}
    </Table>
  );
}

/** space/level-N → clase de Tailwind (px ÷ 4). */
export function SpaceScale() {
  const steps = useMemo(spaceLevels, []);
  return <StepTable steps={steps} prefix="p" bars />;
}

/** dimension/size-N → clase de Tailwind (px ÷ 4). */
export function DimensionScale() {
  const steps = useMemo(dimensionSizes, []);
  return <StepTable steps={steps} prefix="w" />;
}
