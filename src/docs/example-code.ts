/**
 * El código que enseña «Show code», listo para copiar en una app. Storybook lo escribe a partir de la story, con
 * tres cosas que no sirven fuera de ella: el nombre del paquete sin `/components`, las funciones de los tests
 * (`fn()`) y el `meta.story(…)` que envuelve cada ejemplo. También cambia el icono elegido en los controles, que llega
 * como texto, por su componente.
 */
export function exampleCode(code: string): string {
  const example = withIcons(code.replace(/^meta\.story\(([\s\S]*)\)$/, "$1").replace(/\bfn\(\)/g, "() => {}"));
  // Con muchos nombres, Storybook parte el import en varias líneas.
  const imports = /^import \{([^}]*)\} from (['"])(.*?)\2;\n/gm;
  const body = example.replace(imports, "");
  return example.replace(imports, (_, names: string, quote: string, from: string) => {
    // Solo lo que el ejemplo usa: Storybook añade también los imports de los controles.
    const used = names.split(",").map((n) => n.trim()).filter((n) => n && new RegExp(`\\b${n}\\b`).test(body));
    const list = used.length > 4 ? `{\n  ${used.join(",\n  ")},\n}` : `{ ${used.join(", ")} }`;
    return used.length ? `import ${list} from ${quote}${from === "humanist" ? "humanist/components" : from}${quote};\n` : "";
  });
}

/** `iconLeft="Rocket"` pasa a `iconLeft={<Rocket />}`, con su import; `ninguno` se quita. */
function withIcons(code: string): string {
  const chosen = new Set<string>();
  const body = code.replace(/ icon(Left|Right)?="ninguno"/g, "").replace(/ (icon(?:Left|Right)?)="([A-Z]\w*)"/g, (_, prop: string, name: string) => {
    chosen.add(name);
    return ` ${prop}={<${name} />}`;
  });
  if (!chosen.size) return body;
  const lucide = /^import \{([^}]*)\} from (['"])lucide-react\2;\n/m;
  const present = body.match(lucide)?.[1]?.split(",").map((n) => n.trim()).filter(Boolean) ?? [];
  const line = `import { ${[...new Set([...present, ...chosen])].join(", ")} } from 'lucide-react';\n`;
  if (lucide.test(body)) return body.replace(lucide, line);
  // Detrás del último import.
  const end = [...body.matchAll(/^import [^;]*;\n/gm)].reduce((last, m) => m.index + m[0].length, 0);
  return body.slice(0, end) + line + body.slice(end);
}
