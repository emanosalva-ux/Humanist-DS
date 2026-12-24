/**
 * Convierte las stories de un componente en datos que un agente de IA puede leer: sus props
 * (de `argTypes`, lo mismo que muestra Storybook) y el JSX de cada ejemplo.
 */
import { Fragment, createElement, isValidElement } from "react";

/** Los iconos de la documentación, con el nombre que tienen en `lucide-react`. */
const ICON_NAMES = { PlusIcon: "Plus" };

/** `known`: los nombres que exporta el paquete. Un ejemplo que usa otra cosa no se puede copiar y se omite. */
export function describeStories(name, module, known) {
  const { default: meta, ...stories } = module;
  const examples = {};
  for (const [key, story] of Object.entries(stories)) {
    // Catalog es la vista previa de la tarjeta: repite otros ejemplos.
    if (key === "__namedExportsOrder" || key === "Catalog" || story.tags?.includes("!dev")) continue;
    const args = { ...meta.args, ...story.args };
    let code;
    try {
      code = toJsx(unwrap(story.render ? story.render(args) : createElement(meta.component, args)));
    } catch {
      continue; // Usa estado de React: solo se puede ver en Storybook.
    }
    const allowed = [...known, ...Object.values(ICON_NAMES)];
    if ([...code.matchAll(/<([A-Z]\w*)/g)].every(([, tag]) => allowed.includes(tag))) examples[key] = code;
  }
  return {
    name,
    title: meta.title,
    description: meta.parameters?.docs?.description?.component?.trim() ?? "",
    props: Object.entries(meta.argTypes ?? {}).map(([prop, arg]) => ({
      name: prop,
      type: arg.table?.type?.summary ?? "",
      default: arg.table?.defaultValue?.summary ?? "",
      description: arg.description ?? "",
    })),
    examples,
  };
}

/** Quita la caja que solo coloca los ejemplos, para que no parezca parte del uso. */
function unwrap(element) {
  return isValidElement(element) && element.type === "div" ? { ...element, type: Fragment } : element;
}

const typeName = (type) => {
  const name = typeof type === "string" ? type : (type.displayName ?? type.name);
  return ICON_NAMES[name] ?? name;
};

const attribute = ([key, value]) => {
  if (value === true) return ` ${key}`;
  if (typeof value === "string" && !value.includes('"')) return ` ${key}="${value}"`;
  if (isValidElement(value)) return ` ${key}={${toJsx(value)}}`;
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
