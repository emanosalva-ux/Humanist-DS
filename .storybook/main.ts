import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";
import { tokenEditor } from "./token-editor-plugin.ts";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // El orden de la barra lateral (en Storybook 11 va aquí, no en preview.tsx).
  storySorts: [
    {
      order: [
        "Getting started",
        ["Introduction", "Installation", "Quick start", "Language"],
        "Foundations",
        ["Colors", "Typography", "Spacing", "Layout", "Border", "Radius", "Shadows", "Motion", "Opacity", "Iconography", "Accessibility"],
        "Tokens",
        ["Overview", "Palette", "Scale", "Semantics", "Naming", "Equivalences", "Editor"],
        "Guides",
        ["Writing", "Hotkeys", "How to add a token", "Dark mode"],
        "Reference",
        ["Glossary", "Utilities check", "Changelog"],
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
  // Endpoint de desarrollo para el editor de tokens (no existe en el build).
  viteFinal: (config) => ({ ...config, plugins: [...(config.plugins ?? []), tokenEditor()] }),
};

export default config;
