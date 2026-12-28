import { createElement } from "react";
import { icons } from "lucide-react";

const ALL = Object.fromEntries(Object.entries(icons).map(([name, icon]) => [name, createElement(icon)]));

/** Control de Storybook para una prop de icono: todos los de Lucide, con el nombre con el que se importan. */
export const iconControl = (description: string) =>
  ({ control: "select", options: Object.keys(ALL), mapping: ALL, description, table: { type: { summary: "ReactNode" } } }) as const;

/** Como `iconControl`, para una prop opcional: el primero de la lista, `ninguno`, lo quita. */
export const optionalIconControl = (description: string) =>
  ({ ...iconControl(description), options: ["ninguno", ...Object.keys(ALL)], mapping: { ninguno: undefined, ...ALL } }) as const;
