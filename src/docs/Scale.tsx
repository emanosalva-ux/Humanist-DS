import { model } from "./model";
import { scaleStep } from "../tokens/parse-theme";
import { Code, Table, Td } from "./ui";

/** Qué tokens semánticos usan cada paso de la escala. */
function usageBySteps(): Map<string, string[]> {
  const use = new Map<string, string[]>();
  const add = (step: string | undefined, label: string) => {
    if (step === undefined) return;
    use.set(step, [...(use.get(step) ?? []), label]);
  };
  for (const s of model.spacing) add(scaleStep(s.value), s.name === "0" ? "espaciado" : `p-${s.name.replace("_", ".")}`);
  for (const r of model.radii) add(scaleStep(r.value), `rounded-${r.name}`);
  for (const c of model.containers) add(scaleStep(c.value), c.name);
  for (const s of model.shadows) for (const m of s.value.matchAll(/var\(--scale-(\w+)\)/g)) add(m[1], `shadow-${s.name}`);
  for (const b of [1, 2, 4, 8]) add(String(b), b === 1 ? "border" : `border-${b}`);
  return use;
}

/** Escala primitiva completa: valor, y quién la usa (si alguien). */
export function PrimitiveScale() {
  const use = usageBySteps();
  const entries = Object.entries(model.scale);
  return (
    <Table head={["Paso", "Valor", "Lo usan"]}>
      {entries.map(([step, value]) => {
        const users = [...new Set(use.get(step) ?? [])];
        return (
          <tr key={step}>
            <Td className="whitespace-nowrap font-medium">scale-{step}</Td>
            <Td className="whitespace-nowrap">{value}</Td>
            <Td>
              {users.length ? (
                <span className="flex flex-wrap gap-1">
                  {users.slice(0, 6).map((u) => (
                    <Code key={u}>{u}</Code>
                  ))}
                  {users.length > 6 && <span className="text-xs text-caption">+{users.length - 6}</span>}
                </span>
              ) : (
                <span className="text-caption">—</span>
              )}
            </Td>
          </tr>
        );
      })}
    </Table>
  );
}

/** Opacidad primitiva. */
export function AlphaScale() {
  // Quién usa cada paso, leído de theme.css: tokens semánticos (en cualquiera de los dos modos) y tokens de opacidad.
  const use = new Map<string, string[]>();
  const add = (v: string, user: string) => {
    for (const m of v.matchAll(/var\(--alpha-(\d+)\)/g)) use.set(m[1]!, [...(use.get(m[1]!) ?? []), user]);
  };
  for (const t of model.tokens) {
    add(t.light, t.cssVar);
    add(t.dark, t.cssVar);
  }
  for (const o of model.opacity) add(o.value, `--opacity-${o.name}`);
  return (
    <Table head={["Paso", "Valor", "Lo usan"]}>
      {Object.entries(model.alpha).map(([step, value]) => {
        const users = [...new Set(use.get(step) ?? [])];
        return (
          <tr key={step}>
            <Td className="font-medium">alpha-{step}</Td>
            <Td>{value}</Td>
            <Td>
              {users.length ? (
                <span className="flex flex-wrap gap-1">
                  {users.slice(0, 4).map((u) => (
                    <Code key={u}>{u}</Code>
                  ))}
                  {users.length > 4 && <span className="text-xs text-caption">+{users.length - 4}</span>}
                </span>
              ) : (
                <span className="text-caption">—</span>
              )}
            </Td>
          </tr>
        );
      })}
    </Table>
  );
}
