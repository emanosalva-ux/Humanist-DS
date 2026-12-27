/**
 * El código que enseña «Show code», listo para copiar en una app. Storybook lo escribe a partir de la story, con
 * tres cosas que no sirven fuera de ella: el nombre del paquete sin `/components`, las funciones de los tests
 * (`fn()`) y el `meta.story(…)` que envuelve cada ejemplo.
 */
export function exampleCode(code: string): string {
  const example = code.replace(/^meta\.story\(([\s\S]*)\)$/, "$1").replace(/\bfn\(\)/g, "() => {}");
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
