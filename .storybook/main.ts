import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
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
