import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // El orden de la barra lateral (en Storybook 11 va aquí, no en preview.tsx).
  storySorts: [
    {
      order: [
        "Foundations",
        ["Introducción", "Paleta", "Escala", "Colores", "Opacidad", "Tipografía", "Tipografía Mobile", "Radios", "Sombras", "Espaciado", "Layout", "Motion", "Accesibilidad", "Iconografía", "Equivalencias", "Verificación de utilidades"],
        "Guías",
        ["Nomenclatura", "Contenido y tono", "Hotkeys"],
      ],
    },
  ],
  addons: [
    {
      // GFM: tablas y listas de tareas en el MDX de las guías.
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-themes",
    // Instalados para cuando haya componentes (ver PENDIENTES.md):
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
};

export default config;
