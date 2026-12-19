import { model, px } from "./model";
import { Code, Table, Td } from "./ui";

/** Espaciado y tamaños fijos: los pasos de `--spacing-*` con la escala a la que apuntan. */
export function SpacingScale() {
  const steps = model.spacing.filter((s) => s.name !== "0");
  const max = Math.max(...steps.map((s) => Number.parseFloat(px(s.value))));
  return (
    <Table head={["Valor", "Clase", "Escala", ""]}>
      {steps.map((s) => {
        const cls = s.name.replace("_", ".");
        const value = Number.parseFloat(px(s.value));
        return (
          <tr key={s.name}>
            <Td className="whitespace-nowrap">{value} px</Td>
            <Td className="whitespace-nowrap">
              <span className="flex flex-wrap gap-1">
                <Code>{`p-${cls}`}</Code> <Code>{`gap-${cls}`}</Code> <Code>{`w-${cls}`}</Code> <Code>{`size-${cls}`}</Code>
              </span>
            </Td>
            <Td className="whitespace-nowrap">scale-{value}</Td>
            <Td className="w-full">
              <div className="h-3 rounded-xs bg-accent-primary-solid" style={{ width: `${(value / max) * 100}%`, minWidth: 2 }} />
            </Td>
          </tr>
        );
      })}
    </Table>
  );
}
