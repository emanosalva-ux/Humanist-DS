/**
 * Convierte las stories de un componente en datos que un agente de IA puede leer: sus props
 * (de `argTypes`, lo mismo que muestra Storybook) y el JSX de cada ejemplo.
 */
import { icons } from "lucide-react";
import { Fragment, createElement, isValidElement } from "react";

/** `known`: los nombres que exporta el paquete. Un ejemplo que usa algo que no es de ahí ni de Lucide no se puede copiar y se omite. */
export function describeStories(name, module, known) {
  const stories = Object.entries(module);
  const meta = stories[0][1].meta.input;
  const examples = {};
  for (const [key, { input: story }] of stories) {
    // Catalog es la vista previa de la tarjeta: repite otros ejemplos.
    if (key === "Catalog" || story.tags?.includes("!dev")) continue;
    const args = { ...meta.args, ...story.args };
    let code;
    try {
      code = toJsx(unwrap(story.render ? story.render(args) : createElement(meta.component, args)));
    } catch {
      continue; // Usa estado de React: solo se puede ver en Storybook.
    }
    const tags = [...new Set([...code.matchAll(/<([A-Z]\w*)/g)].map(([, tag]) => tag))];
    if (tags.every((tag) => known.includes(tag) || tag in icons)) examples[key] = importsFor(tags, name, known) + code;
  }
  return {
    name,
    title: meta.title,
    description: meta.parameters?.docs?.description?.component?.trim() ?? "",
    // Los que llevan `if` son controles de Storybook que dependen de otro, no props.
    props: Object.entries(meta.argTypes ?? {}).filter(([, arg]) => !arg.if).map(([prop, arg]) => ({
      name: prop,
      type: arg.table?.type?.summary ?? "",
      default: arg.table?.defaultValue?.summary ?? "",
      description: arg.description ?? "",
    })),
    examples,
  };
}

/** Los imports de un ejemplo. Si solo usa el propio componente no lleva: ese import ya está al principio de su página. */
function importsFor(tags, name, known) {
  if (tags.every((tag) => tag === name)) return "";
  const line = (names, from) => (names.length ? `import { ${names.join(", ")} } from "${from}";\n` : "");
  const own = tags.filter((tag) => known.includes(tag));
  return `${line(own, "humanist/components")}${line(tags.filter((tag) => !own.includes(tag)), "lucide-react")}\n`;
}

/** Quita la caja que solo coloca los ejemplos, para que no parezca parte del uso. */
function unwrap(element) {
  return isValidElement(element) && element.type === "div" ? { ...element, type: Fragment } : element;
}

const typeName = (type) => (typeof type === "string" ? type : (type.displayName ?? type.name));

const attribute = ([key, value]) => {
  if (value === true) return ` ${key}`;
  if (typeof value === "string" && !value.includes('"')) return ` ${key}="${value}"`;
  // Varias piezas en una prop necesitan su fragmento: sin él, el JSX no es válido.
  if (isValidElement(value)) return ` ${key}={${value.type === Fragment ? `<>\n${toJsx(value)}\n</>` : toJsx(value)}}`;
  return ` ${key}={${typeof value === "function" ? "() => {}" : JSON.stringify(value)}}`;
};

export function toJsx(node, indent = "") {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map((n) => toJsx(n, indent)).filter(Boolean).join(`\n${indent}`);
  if (!isValidElement(node)) return String(node);
  const { children, ...props } = node.props;
  const list = [children].flat(Infinity).filter((c) => c !== null && c !== undefined && typeof c !== "boolean");
  if (node.type === Fragment) return list.map((c) => toJsx(c, indent)).join(`\n${indent}`);
  const name = typeName(node.type);
  const open = `<${name}${Object.entries(props).filter(([, v]) => v !== undefined).map(attribute).join("")}`;
  if (!list.length) return `${open} />`;
  // Con texto entre medias, en una línea: un salto añadiría un espacio.
  if (list.some((c) => !isValidElement(c))) return `${open}>${list.map((c) => toJsx(c, indent)).join("")}</${name}>`;
  const inner = `${indent}  `;
  return `${open}>\n${inner}${list.map((c) => toJsx(c, inner)).join(`\n${inner}`)}\n${indent}</${name}>`;
}
